import "dotenv/config";
import { PrismaClient } from "../../generated/prisma/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";
import { withAccelerate } from "@prisma/extension-accelerate";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const isAccelerate =
  connectionString.startsWith("prisma://") ||
  connectionString.startsWith("prisma+postgres://");

const prisma = isAccelerate
  ? new PrismaClient({ accelerateUrl: connectionString }).$extends(withAccelerate())
  : new PrismaClient({
      adapter: new PrismaPg({ connectionString }),
    });

export default prisma;
