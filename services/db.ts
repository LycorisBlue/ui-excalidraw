// src/services/db.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ["warn", "error"], // tu peux ajouter "query" si besoin pour debugger
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
