"use server";

import prisma from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

/**
 * جلب قائمة المصروفات الخاصة بالمستخدم الحالي
 */
export async function getExpensesAction() {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    const expenses = await prisma.expense.findMany({
      where: { ownerId: user.id },
      orderBy: { date: "desc" },
    });

    return {
      success: true,
      data: expenses.map((ex) => ({
        ...ex,
        title: ex.title,
        description: ex.note,
        date: ex.date.toISOString(),
      })),
    };
  } catch (error) {
    console.error("fetch expenses error:", error);
    return { success: false, error: "فشل في تحميل المصروفات" };
  }
}

/**
 * إضافة مصروف جديد
 */
export async function createExpenseAction(values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "يرجى تسجيل الدخول" };

    const expense = await prisma.expense.create({
      data: {
        title: values.title,
        amount: parseFloat(values.amount),
        date: new Date(values.date),
        note: values.description,
        ownerId: user.id,
      },
    });

    revalidatePath("/expenses");
    revalidatePath("/");
    return { success: true, data: expense };
  } catch (error) {
    console.error("create expense error:", error);
    return { success: false, error: "فشل في إضافة المصروف" };
  }
}

/**
 * تحديث بيانات مصروف
 */
export async function updateExpenseAction(id, values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "غير مصرح لك" };

    await prisma.expense.updateMany({
      where: { id, ownerId: user.id },
      data: {
        title: values.title,
        amount: parseFloat(values.amount),
        date: new Date(values.date),
        note: values.description,
      },
    });

    revalidatePath("/expenses");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("update expense error:", error);
    return { success: false, error: "فشل في حفظ التعديلات" };
  }
}

/**
 * حذف مصروف
 */
export async function deleteExpenseAction(id) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    await prisma.expense.deleteMany({
      where: { id, ownerId: user.id },
    });

    revalidatePath("/expenses");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { success: false, error: "فشل في الحذف" };
  }
}
