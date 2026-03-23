import { PrismaClient } from '@prisma/client'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'

/**
 * إعداد Prisma باستخدام Driver Adapter (PostgreSQL) 
 * لضمان التوافقية العالية مع بيئات Serverless و Next.js Runtimes.
 */

const globalForPrisma = globalThis

// إنشاء الـ Adapter باستخدام مكتبة 'pg'
let adapter = undefined
if (process.env.DATABASE_URL) {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  })
  adapter = new PrismaPg(pool)
}

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma;
