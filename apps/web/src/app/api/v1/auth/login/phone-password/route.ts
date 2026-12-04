import { NextResponse } from "next/server";
import { z } from "zod";
import { loginPhonePasswordSchema } from "@my-app/shared/schemas/auth.schema";
import { loginWithPhonePassword, sendRegistrationOtp } from "@/server/services/auth.service";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const parsed = loginPhonePasswordSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
                { status: 400 },
            );
        }

        const headers = request.headers;
        const result = await loginWithPhonePassword({
            phoneNumber: parsed.data.phoneNumber,
            password: parsed.data.password,
            headers: headers as Headers,
        });

        // Check if login was successful
        if (result.status === 200 && result.body && result.body.user) {
            // Step 2: Send OTP to the phone number for 2FA (always enabled by default)
            const otpResult = await sendRegistrationOtp({
                phoneNumber: parsed.data.phoneNumber,
                headers: headers as Headers,
            });

            return NextResponse.json(
                {
                    ...result.body,
                    requires2FA: true,
                    otpSent: true,
                    message: "OTP sent to your mobile number. Please verify to complete login.",
                },
                {
                    status: 200,
                    headers: otpResult.headers,
                },
            );
        }

        return NextResponse.json(result.body, {
            status: result.status,
            headers: result.headers,
        });
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Internal server error" },
            { status: 500 },
        );
    }
}
