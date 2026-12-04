import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { hashPassword } from "@better-auth/utils/password";

type AuthApiResponse = Awaited<ReturnType<typeof auth.api.sendPhoneNumberOTP>>;

/**
 * Calls a better-auth `auth.api.*` endpoint with `asResponse: true` so that
 * session cookies (Set-Cookie) and status codes are preserved.
 * Returns { status, body, headers } for the route handler to forward.
 */
async function callAuthApi(endpoint: any, input: { body: unknown; headers: Headers }) {
    const response = await endpoint({
        ...input,
        method: "POST",
        asResponse: true,
    } as any);
    const body = (await response.json()) as Record<string, unknown>;
    const headers: Record<string, string> = {};
    response.headers.forEach((value: string, key: string) => {
        headers[key] = value;
    });
    return { status: response.status, body, headers };
}

/**
 * OTP-only login: verify OTP and create a session (signUpOnVerification
 * auto-creates the user if they don't exist). No password involved.
 */
export async function verifyOtpLogin(params: { phoneNumber: string; otp: string; headers: Headers }) {
    const { phoneNumber, otp, headers } = params;
    return callAuthApi(auth.api.verifyPhoneNumber, {
        body: { phoneNumber, code: otp },
        headers,
    });
}

/** Step 1: Send OTP to a phone number for registration/login. */
export async function sendRegistrationOtp(params: {
    phoneNumber: string;
    headers: Headers;
}) {
    return callAuthApi(auth.api.sendPhoneNumberOTP, {
        body: { phoneNumber: params.phoneNumber },
        headers: params.headers,
    });
}

/**
 * Verify OTP and complete 2FA login session after successful password authentication.
 * This is used when a user has already authenticated with phone+password and now
 * needs to verify the OTP to finalize their session.
 */
export async function verifyAndComplete2FA(params: {
    phoneNumber: string;
    otp: string;
    headers: Headers;
}) {
    const { phoneNumber, otp, headers } = params;
    return callAuthApi(auth.api.verifyPhoneNumber, {
        body: { phoneNumber, code: otp },
        headers,
    });
}

/**
 * Step 2: Verify OTP and register a new user with mobile + password.
 *
 * Flow:
 * 1. Verify OTP (disableSession: true — just proves phone ownership)
 * 2. If user exists by phone → mark phoneNumberVerified = true
 * 3. If not → create user via email+password signUp (temp email + password),
 *    then link phoneNumber and mark verified
 */
export async function verifyAndRegister(params: {
    phoneNumber: string;
    otp: string;
    password: string;
    name?: string | null;
    headers: Headers;
}) {
    const { phoneNumber, otp, password, name, headers } = params;

    // 1. Verify OTP ownership without creating a session yet
    await callAuthApi(auth.api.verifyPhoneNumber, {
        body: { phoneNumber, code: otp, disableSession: true },
        headers,
    });

    // 2. Check if user already exists by phone
    const existingUser = await prisma.user.findUnique({
        where: { phoneNumber },
    });

    const tempEmail = `${phoneNumber.replace(/^\+/, "")}@phone.hublend.local`;
    const displayName = name ?? phoneNumber;

    let user: any;
    if (existingUser) {
        // Already registered — just mark the phone as verified
        user = await prisma.user.update({
            where: { id: existingUser.id },
            data: {
                phoneNumberVerified: true,
                ...(existingUser.phoneNumber !== phoneNumber && { phoneNumber }),
            },
        });
        return {
            status: 200 as const,
            body: {
                message: "Phone verified and account updated",
                user: { id: user.id, phoneNumber: user.phoneNumber, phoneNumberVerified: user.phoneNumberVerified, role: user.role },
            },
            headers: {} as Record<string, string>,
        };
    }

    // 3. Create user with email+password (temp email) + session
    const signUp = await callAuthApi(auth.api.signUpEmail, {
        body: { name: displayName, email: tempEmail, password },
        headers,
    });

    const signUpUser = (signUp.body as { user?: { id: string; token?: string } }).user;
    if (signUp.status !== 200 || !signUpUser) {
        return {
            status: signUp.status,
            body: { error: "Failed to create account" },
            headers: signUp.headers,
        };
    }

    // 4. Link phone number and mark verified on the newly created user
    user = await prisma.user.update({
        where: { id: signUpUser.id },
        data: {
            phoneNumber,
            phoneNumberVerified: true,
        },
    });

    return {
        status: 201 as const,
        body: {
            message: "Account created successfully",
            token: (signUp.body as { token?: string }).token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phoneNumber: user.phoneNumber,
                phoneNumberVerified: user.phoneNumberVerified,
                role: user.role,
            },
        },
        headers: signUp.headers,
    };
}

/**
 * Login with mobile number + password.
 * Looks up the user by phone, then signs in with their email + password.
 */
export async function loginWithPhonePassword(params: {
    phoneNumber: string;
    password: string;
    headers: Headers;
}) {
    const { phoneNumber, password, headers } = params;

    const user = await prisma.user.findUnique({
        where: { phoneNumber },
        include: { accounts: true },
    });

    if (!user) {
        return {
            status: 401 as const,
            body: { error: "Invalid phone number or password" },
            headers: {} as Record<string, string>,
        };
    }

    const credentialAccount = user.accounts.find(
        (a) => a.providerId === "credential" && a.accountId === user.id,
    );

    if (!credentialAccount) {
        return {
            status: 401 as const,
            body: { error: "No password set for this account. Use OTP login instead." },
            headers: {} as Record<string, string>,
        };
    }

    // Sign in via better-auth email+password (user.email is the temp email from signUpOnVerification)
    const signIn = await callAuthApi(auth.api.signInEmail, {
        body: { email: user.email, password },
        headers,
    });

    return signIn;
}

/** Step 1: Send OTP to a phone number for password reset. */
export async function sendResetOtp(params: { phoneNumber: string; headers: Headers }) {
    const { phoneNumber, headers } = params;

    // Only send OTP if the phone number is registered (prevents enumeration
    // but we still return a generic success message to the client)
    const user = await prisma.user.findUnique({
        where: { phoneNumber },
    });

    if (!user) {
        return {
            status: 200 as const,
            body: { message: "If this phone number is registered, an OTP has been sent" },
            headers: {} as Record<string, string>,
        };
    }

    return callAuthApi(auth.api.sendPhoneNumberOTP, {
        body: { phoneNumber },
        headers,
    });
}

/**
 * Step 2: Verify OTP and reset the user's password.
 *
 * Flow:
 * 1. Verify OTP (disableSession: true)
 * 2. Find user by phone
 * 3. Hash new password with scrypt (same as better-auth) and upsert
 *    the credential Account record
 */
export async function verifyAndResetPassword(params: {
    phoneNumber: string;
    otp: string;
    newPassword: string;
    headers: Headers;
}) {
    const { phoneNumber, otp, newPassword, headers } = params;

    // 1. Verify OTP ownership
    await callAuthApi(auth.api.verifyPhoneNumber, {
        body: { phoneNumber, code: otp, disableSession: true },
        headers,
    });

    // 2. Find user by phone
    const user = await prisma.user.findUnique({
        where: { phoneNumber },
        include: { accounts: true },
    });

    if (!user) {
        return {
            status: 404 as const,
            body: { error: "User not found" },
            headers: {} as Record<string, string>,
        };
    }

    const credentialAccount = user.accounts.find(
        (a) => a.providerId === "credential" && a.accountId === user.id,
    );

    const hashedPassword = await hashPassword(newPassword);

    if (credentialAccount) {
        await prisma.account.update({
            where: { id: credentialAccount.id },
            data: { password: hashedPassword },
        });
    } else {
        await prisma.account.create({
            data: {
                userId: user.id,
                providerId: "credential",
                accountId: user.id,
                password: hashedPassword,
            },
        });
    }

    return {
        status: 200 as const,
        body: { message: "Password reset successfully" },
        headers: {} as Record<string, string>,
    };
}