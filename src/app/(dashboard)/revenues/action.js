"use server";

import prisma from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

/**
 * جلب قائمة الإيرادات الخاصة بالمستخدم الحالي
 */
export async function getRevenuesAction() {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "فشلت المصادقة" };

    const revenues = await prisma.revenue.findMany({
      where: { ownerId: user.id },
      orderBy: { date: "desc" },
    });

    return { 
      success: true, 
      data: revenues.map(r => ({
        ...r,
        date: r.date.toISOString(),
      }))
    };
  } catch (error) {
    console.error("fetch revenues error:", error);
    return { success: false, error: "فشل في تحميل الإيرادات" };
  }
}

/**
 * إضافة إيراد جديد
 */
export async function createRevenueAction(values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "يرجى تسجيل الدخول" };

    const revenue = await prisma.revenue.create({
      data: {
        source: values.source,
        amount: parseFloat(values.amount),
        date: new Date(values.date),
        description: values.description,
        ownerId: user.id,
      },
    });

    revalidatePath("/revenues");
    revalidatePath("/");
    return { success: true, data: revenue };
  } catch (error) {
    return { success: false, error: "فشل في إضافة الإيراد" };
  }
}

/**
 * تحديث بيانات إيراد
 */
export async function updateRevenueAction(id, values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "غير مصرح لك" };

    await prisma.revenue.updateMany({
      where: { id, ownerId: user.id },
      data: {
        source: values.source,
        amount: parseFloat(values.amount),
        date: new Date(values.date),
        description: values.description,
      },
    });

    revalidatePath("/revenues");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { success: false, error: "فشل في حفظ التعديلات" };
  }
}

/**
 * حذف إيراد
 */
export async function deleteRevenueAction(id) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    await prisma.revenue.deleteMany({
      where: { id, ownerId: user.id },
    });

    revalidatePath("/revenues");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { success: false, error: "فشل في الحذف" };
  }
}
