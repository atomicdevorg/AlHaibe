import { PrismaClient } from "@/lib/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaPostgresAdapter } from "@prisma/adapter-ppg";

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

// A `prisma+postgres://…?api_key=<jwt>` URL (Prisma Postgres / Accelerate)
// can't be used by a driver adapter directly — adapters need the direct
// connection form `postgres://<tenant_id>:<secure_key>@db.prisma.io:5432/…`.
// Both values are embedded in the api_key JWT, so derive them.
function toDirectUrl(prismaPostgresUrl: string): string {
  const url = new URL(prismaPostgresUrl.replace(/^prisma\+postgres:/, "https:"));
  const apiKey = url.searchParams.get("api_key");
  if (!apiKey) {
    throw new Error(
      "DATABASE_URL is a prisma+postgres:// URL but has no api_key parameter.",
    );
  }
  let payload: { tenant_id?: string; secure_key?: string };
  try {
    payload = JSON.parse(
      Buffer.from(apiKey.split(".")[1], "base64url").toString("utf8"),
    );
  } catch {
    throw new Error("DATABASE_URL api_key is not a valid Prisma Postgres key.");
  }
  if (!payload.tenant_id || !payload.secure_key) {
    throw new Error(
      "DATABASE_URL api_key is missing tenant credentials. Copy a fresh connection string from console.prisma.io.",
    );
  }
  return `postgres://${payload.tenant_id}:${payload.secure_key}@db.prisma.io:5432/postgres`;
}

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env — see the comments there for the expected format.",
    );
  }

  const adapter = url.startsWith("prisma+postgres://")
    ? new PrismaPostgresAdapter({ connectionString: toDirectUrl(url) })
    : new PrismaPg({ connectionString: url });

  return new PrismaClient({ adapter });
}

export const prisma = global.__prisma ?? createClient();

if (process.env.NODE_ENV !== "production") {
  global.__prisma = prisma;
}
