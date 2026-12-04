import path from "node:path";
import dotenv from "dotenv";
import { defineConfig } from "prisma/config";

// Load root monorepo .env (and local apps/web/.env if present)
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config();

export default defineConfig({
    schema: path.join("prisma", "schema"),
    migrations: {
        path: path.join("prisma", "migrations"),
        seed: "tsx prisma/seed.ts",
    },
    datasource: {
        // Fallback allows `prisma generate` to succeed during `pnpm install` / Docker builds before runtime env vars are injected
        url: process.env.DATABASE_URL
    },
});
