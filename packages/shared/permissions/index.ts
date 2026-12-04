export const ROLES = {
    USER: "USER",
    SUPER_ADMIN: "SUPER_ADMIN",
    ADMIN: "ADMIN",
    ACCOUNTANT: "ACCOUNTANT",
    ASM: "ASM", // Area Sales Manager
    EXECUTIVE: "EXECUTIVE",
    RTOA: "RTOA", // RTO Agent
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export const PERMISSIONS = {
    PROFILE_READ: "profile:read",
    PROFILE_UPDATE: "profile:update",
    ADMIN_ACCESS: "admin:access",
    USERS_MANAGE: "users:manage",
    LOANS_READ: "loans:read",
    LOANS_UPDATE_STATUS: "loans:update_status",
    ACCOUNTS_READ: "accounts:read",
    ACCOUNTS_APPROVE: "accounts:approve",
    ACCOUNTS_UPDATE_STATUS: "accounts:update_status",
    IMAGES_UPLOAD: "images:upload",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/** Baseline permissions every authenticated role holds. */
const PROFILE_PERMISSIONS = [
    PERMISSIONS.PROFILE_READ,
    PERMISSIONS.PROFILE_UPDATE,
] as const;

/** Full-access permission set (SuperAdmin + Admin). */
const FULL_ACCESS_PERMISSIONS: readonly Permission[] = [
    ...PROFILE_PERMISSIONS,
    PERMISSIONS.ADMIN_ACCESS,
    PERMISSIONS.USERS_MANAGE,
    PERMISSIONS.LOANS_READ,
    PERMISSIONS.LOANS_UPDATE_STATUS,
    PERMISSIONS.ACCOUNTS_READ,
    PERMISSIONS.ACCOUNTS_APPROVE,
    PERMISSIONS.ACCOUNTS_UPDATE_STATUS,
    PERMISSIONS.IMAGES_UPLOAD,
];

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
    USER: [...PROFILE_PERMISSIONS],
    SUPER_ADMIN: FULL_ACCESS_PERMISSIONS,
    ADMIN: FULL_ACCESS_PERMISSIONS,
    // Accounts-related access with approvals & status updates + loan visibility
    ACCOUNTANT: [
        ...PROFILE_PERMISSIONS,
        PERMISSIONS.LOANS_READ,
        PERMISSIONS.LOANS_UPDATE_STATUS,
        PERMISSIONS.ACCOUNTS_READ,
        PERMISSIONS.ACCOUNTS_APPROVE,
        PERMISSIONS.ACCOUNTS_UPDATE_STATUS,
    ],
    // View-only loans + update loan status
    ASM: [...PROFILE_PERMISSIONS, PERMISSIONS.LOANS_READ, PERMISSIONS.LOANS_UPDATE_STATUS],
    // Upload images + view-only loans
    EXECUTIVE: [...PROFILE_PERMISSIONS, PERMISSIONS.LOANS_READ, PERMISSIONS.IMAGES_UPLOAD],
    // Same as Executive (RTO Agent)
    RTOA: [...PROFILE_PERMISSIONS, PERMISSIONS.LOANS_READ, PERMISSIONS.IMAGES_UPLOAD],
};

export function can(role: string | null | undefined, permission: Permission): boolean {
    if (!role || !(role in ROLE_PERMISSIONS)) {
        return false;
    }
    return ROLE_PERMISSIONS[role as UserRole].includes(permission);
}
