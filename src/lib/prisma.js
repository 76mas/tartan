import { PrismaClient } from "@prisma/client";

// ─────────────────────────────────────────────────────────────
//  getDatabaseUrl()
//
//  هنا تضع منطقك الخاص لجلب الـ Connection String.
//  الأولوية:
//    1. متغيّر بيئة مخصص (TARTAN_DATABASE_URL) — إن وُجد
//    2. المتغيّر الافتراضي (DATABASE_URL)
//
//  يمكنك تعديل هذه الدالة لتقرأ القيمة من:
//    - Vault / Secret Manager (AWS Secrets, Azure Key Vault …)
//    - ملف config مشفّر
//    - Multi-tenant logic (قاعدة بيانات مختلفة لكل مستأجر)
// ─────────────────────────────────────────────────────────────
function getDatabaseUrl() {
  const url =
    process.env.TARTAN_DATABASE_URL ?? // متغيّر بيئة مخصص (اختياري)
    process.env.DATABASE_URL;          // الافتراضي من .env

  if (!url) {
    throw new Error(
      "❌  لم يتم العثور على DATABASE_URL.\n" +
        "    تأكد من وجود ملف .env أو تعيين متغيّر TARTAN_DATABASE_URL."
    );
  }

  return url;
}

// ─────────────────────────────────────────────────────────────
//  Singleton Pattern
//
//  في بيئة Development تُعيد Next.js تحميل الوحدات (HMR)
//  ما يُسبب إنشاء اتصالات قاعدة بيانات متعددة.
//  الحل: تخزين instance واحدة على globalThis لإعادة استخدامها.
// ─────────────────────────────────────────────────────────────

const globalForPrisma = globalThis;

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    // ✅ الطريقة الجديدة: تمرير الـ URL مباشرةً في الكونستراكتور
    //    هذا يتجاوز أي قيمة datasource وقت التشغيل
    datasourceUrl: getDatabaseUrl(),

    // قم بتفعيل السطر التالي لتتبع الاستعلامات أثناء التطوير
    // log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
