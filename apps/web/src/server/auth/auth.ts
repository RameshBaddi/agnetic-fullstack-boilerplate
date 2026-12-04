import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { admin, emailOTP, phoneNumber } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";
import { expo } from "@better-auth/expo";
import { prisma } from "@/server/db/prisma";
import { sendTemplatedEmail } from "@/server/notifications/email.service";
import { sendTemplatedSms } from "@/server/notifications/sms.service";

// Admin role definitions. Role keys MUST exactly match the `UserRole` enum
// values because Better Auth resolves role permissions by exact name lookup.
const statement = { ...defaultStatements } as const;
const adminAccessControl = createAccessControl(statement);

const adminRoleDefinitions = {
    SUPER_ADMIN: adminAccessControl.newRole({ ...adminAc.statements }),
    ADMIN: adminAccessControl.newRole({ ...adminAc.statements }),
    USER: adminAccessControl.newRole({ user: [], session: [] }),
};

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    emailAndPassword: {
        enabled: true,
    },
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
                defaultValue: "USER",
                input: false,
            },
        },
    },
    plugins: [
        expo(),
        admin({
            ac: adminAccessControl,
            roles: adminRoleDefinitions,
            defaultRole: "USER",
            adminRoles: ["SUPER_ADMIN", "ADMIN"],
        }),
        emailOTP({
            otpLength: 6,
            expiresIn: 300,
            async sendVerificationOTP({ email, otp }) {
                await sendTemplatedEmail({
                    to: email,
                    template: "otp",
                    payload: { otp, expiresInMinutes: 5 },
                });
            },
        }),
        phoneNumber({
            otpLength: 6,
            expiresIn: 300,
            async sendOTP({ phoneNumber: to, code }) {
                await sendTemplatedSms({
                    phoneNumber: to,
                    template: "otp",
                    payload: { otp: code, expiresInMinutes: 5 },
                });
            },
            signUpOnVerification: {
                getTempEmail: (phone) => `${phone}@phone.hublend.local`,
                getTempName: (phone) => phone,
            },
        }),
    ],
    trustedOrigins: [
        process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
        "hublend://",
    ],
});

export type AuthSession = typeof auth.$Infer.Session;
