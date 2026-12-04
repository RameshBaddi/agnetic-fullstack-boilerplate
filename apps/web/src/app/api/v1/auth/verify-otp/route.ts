import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyOtpSchema } from "@my-app/shared/schemas/auth.schema";
import { verifyOtpLogin, verifyAndComplete2FA } from "@/server/services/auth.service";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const parsed = verifyOtpSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
                { status: 400 },
            );
        }

        const headers = request.headers;
        const result = await verifyAndComplete2FA({
            phoneNumber: parsed.data.phoneNumber,
            otp: parsed.data.otp,
            headers: headers as Headers,
        });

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
