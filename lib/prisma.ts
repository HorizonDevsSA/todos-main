import { PrismaClient } from "@prisma/client"

// Prisma singleton (docs/02-database-setup.md)
// Next.js hot-reloads modules in dev; a module-level singleton prevents
// exhausting database connections with a new PrismaClient per reload.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
