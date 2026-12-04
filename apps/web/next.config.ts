import path from "node:path";
import dotenv from "dotenv";
import type { NextConfig } from "next";

// Load the monorepo root `.env` (mirrors apps/web/prisma.config.ts) so the
// Next.js server runtime can read DATABASE_URL / BETTER_AUTH_SECRET / etc.
// Existing process.env values always win (dotenv does not override by default).
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config();

const nextConfig: NextConfig = {
    output: "standalone",
    cacheComponents: true,
    partialPrefetching: true,
};

export default nextConfig;
