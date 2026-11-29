export const ROLES = {
    USER: "USER",
    ADMIN: "ADMIN",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export const PERMISSIONS = {
    PROFILE_READ: "profile:read",
    PROFILE_UPDATE: "profile:update",
    ADMIN_ACCESS: "admin:access",
    USERS_MANAGE: "users:manage",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
    USER: [PERMISSIONS.PROFILE_READ, PERMISSIONS.PROFILE_UPDATE],
    ADMIN: [
        PERMISSIONS.PROFILE_READ,
        PERMISSIONS.PROFILE_UPDATE,
        PERMISSIONS.ADMIN_ACCESS,
        PERMISSIONS.USERS_MANAGE,
    ],
};

export function can(role: string | null | undefined, permission: Permission): boolean {
    if (!role || !(role in ROLE_PERMISSIONS)) {
        return false;
    }
    return ROLE_PERMISSIONS[role as UserRole].includes(permission);
}
