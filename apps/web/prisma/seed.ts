import path from "node:path";
import dotenv from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "@better-auth/utils/password";
import { PrismaClient } from "../src/generated/prisma/client";

// Load the root monorepo .env (and local apps/web/.env if present), mirroring
// `apps/web/prisma.config.ts` so the seed can be run standalone via tsx.
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config();

/** Application role slugs seeded into the `user.role` enum column. */
type SeedRole = "SUPER_ADMIN" | "ADMIN" | "ACCOUNTANT" | "ASM" | "EXECUTIVE" | "RTOA";

interface SeedUser {
    name: string;
    email: string;
    phoneNumber: string;
    role: SeedRole;
    /** Optional per-user env key to override the default seed password. */
    passwordEnvKey: string;
}

/** Fallback password for every seeded account (dev-only). */
const DEFAULT_PASSWORD = "Password@123";

const SEED_USERS: readonly SeedUser[] = [
    {
        name: "Super Admin",
        email: "superadmin@hublend.local",
        phoneNumber: "9000000001",
        role: "SUPER_ADMIN",
        passwordEnvKey: "SEED_SUPER_ADMIN_PASSWORD",
    },
    {
        name: "Admin",
        email: "admin@hublend.local",
        phoneNumber: "9000000002",
        role: "ADMIN",
        passwordEnvKey: "SEED_ADMIN_PASSWORD",
    },
    {
        name: "Accountant",
        email: "accountant@hublend.local",
        phoneNumber: "9000000003",
        role: "ACCOUNTANT",
        passwordEnvKey: "SEED_ACCOUNTANT_PASSWORD",
    },
    {
        name: "Area Sales Manager",
        email: "asm@hublend.local",
        phoneNumber: "9000000004",
        role: "ASM",
        passwordEnvKey: "SEED_ASM_PASSWORD",
    },
    {
        name: "Executive",
        email: "executive@hublend.local",
        phoneNumber: "9000000005",
        role: "EXECUTIVE",
        passwordEnvKey: "SEED_EXECUTIVE_PASSWORD",
    },
    {
        name: "RTO Agent",
        email: "rtoa@hublend.local",
        phoneNumber: "9000000006",
        role: "RTOA",
        passwordEnvKey: "SEED_RTOA_PASSWORD",
    },
];

async function seedUser(prisma: PrismaClient, seed: SeedUser): Promise<void> {
    const password = process.env[seed.passwordEnvKey]?.trim() || DEFAULT_PASSWORD;

    // Match an existing user by either unique key so re-running the seed is idempotent
    // (e.g. a phone-first signup creates a user with a temp `phone@phone.hublend.local` email).
    const existing = await prisma.user.findFirst({
        where: { OR: [{ email: seed.email }, { phoneNumber: seed.phoneNumber }] },
    });

    const user = existing
        ? await prisma.user.update({
              where: { id: existing.id },
              data: {
                  name: seed.name,
                  email: seed.email,
                  phoneNumber: seed.phoneNumber,
                  role: seed.role,
                  emailVerified: true,
                  phoneNumberVerified: true,
              },
          })
        : await prisma.user.create({
              data: {
                  name: seed.name,
                  email: seed.email,
                  phoneNumber: seed.phoneNumber,
                  role: seed.role,
                  emailVerified: true,
                  phoneNumberVerified: true,
              },
          });

    // Upsert the Better Auth credential account (providerId "credential", accountId = user.id).
    const passwordHash = await hashPassword(password);
    const credentialAccount = await prisma.account.findFirst({
        where: { userId: user.id, providerId: "credential" },
    });

    if (credentialAccount) {
        await prisma.account.update({
            where: { id: credentialAccount.id },
            data: { accountId: user.id, password: passwordHash },
        });
    } else {
        await prisma.account.create({
            data: {
                userId: user.id,
                providerId: "credential",
                accountId: user.id,
                password: passwordHash,
            },
        });
    }

    console.log(`  ✓ ${user.role.padEnd(11)} ${user.email}  (phone: ${user.phoneNumber})`);
}

async function main() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
        throw new Error("DATABASE_URL is not set. Copy .env.example to .env at the repo root first.");
    }

    const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

    try {
        console.log("Seeding application users...\n");
        for (const seed of SEED_USERS) {
            await seedUser(prisma, seed);
        }
        console.log(`\nDone. Seeded ${SEED_USERS.length} users.`);
        console.log(`Password for all seeded users: ${DEFAULT_PASSWORD} (override via SEED_*_PASSWORD env vars).`);
    } finally {
        await prisma.$disconnect();
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\nSeed failed:", error);
        process.exit(1);
    });
