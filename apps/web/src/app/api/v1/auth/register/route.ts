import { NextResponse } from "next/server";
import { z } from "zod";
import { registerSchema } from "@my-app/shared/schemas/auth.schema";
import { verifyAndRegister } from "@/server/services/auth.service";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const parsed = registerSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
                { status: 400 },
            );
        }

        const headers = request.headers;
        const result = await verifyAndRegister({
            phoneNumber: parsed.data.phoneNumber,
            otp: parsed.data.otp,
            password: parsed.data.password,
            name: parsed.data.name ?? null,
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
