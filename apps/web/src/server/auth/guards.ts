import { NextResponse } from "next/server";
import { auth } from "./auth";
import { can, type Permission, type UserRole } from "./permissions";

export interface Actor {
    userId: string;
    email: string;
    role: UserRole;
}

export class AuthGuardError extends Error {
    constructor(
        public readonly status: 401 | 403,
        message: string
    ) {
        super(message);
    }
}

export async function requireAuth(headers: Headers): Promise<Actor> {
    const session = await auth.api.getSession({ headers });

    if (!session?.user) {
        throw new AuthGuardError(401, "Unauthorized");
    }

    return {
        userId: session.user.id,
        email: session.user.email,
        role: ((session.user as { role?: UserRole }).role ?? "USER") as UserRole,
    };
}

export async function requirePermission(
    headers: Headers,
    permission: Permission
): Promise<Actor> {
    const actor = await requireAuth(headers);

    if (!can(actor.role, permission)) {
        throw new AuthGuardError(403, `Forbidden: missing permission ${permission}`);
    }

    return actor;
}

export function handleGuardError(error: unknown) {
    if (error instanceof AuthGuardError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
}
