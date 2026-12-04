import { NextResponse } from "next/server";
import { z } from "zod";
import { sendOtpSchema } from "@my-app/shared/schemas/auth.schema";
import { sendRegistrationOtp } from "@/server/services/auth.service";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const parsed = sendOtpSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
                { status: 400 },
            );
        }

        const headers = request.headers;
        const result = await sendRegistrationOtp({
            phoneNumber: parsed.data.phoneNumber,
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
