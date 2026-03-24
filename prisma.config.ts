// =============================================================
//  prisma.config.ts — Tartan Project
//
//  ✅  هذا الملف هو "صاحب الـ URL" في Prisma 7+
//      يستخدمه Prisma CLI فقط:
//        prisma generate
//        prisma migrate dev
//        prisma db push
//        prisma studio
//
//  ⚡  في Runtime (Next.js) يتم تجاوز هذا بالكامل عبر
//      datasourceUrl في constructor الـ PrismaClient
//      (انظر src/lib/prisma.ts)
// =============================================================

import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",

  migrations: {
    path: "prisma/migrations",
  },

  datasource: {
    // الـ URL الذي يستخدمه Prisma CLI للـ migrations وغيرها
    // url: env("DATABASE_URL"),
    url: env("DIRECT_URL"),
  },
});
