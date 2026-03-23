"use server";

import prisma from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

/**
 * جلب بيانات المالك الحالي
 */
export async function getOwnerAction() {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    const owner = await prisma.owner.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        courtName: true,
        hourlyRate: true,
        phone: true,
        location: true,
        logo: true,
      }
    });

    return { success: true, data: owner };
  } catch (error) {
    console.error("fetch owner error:", error);
    return { success: false, error: "فشل جلب البيانات" };
  }
}

/**
 * تحديث بيانات المالك
 */
export async function updateOwnerAction(values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "غير مصرح لك" };

    const updated = await prisma.owner.update({
      where: { id: user.id },
      data: {
        name: values.name,
        email: values.email,
        phone: values.phone,
        courtName: values.courtName,
        hourlyRate: parseFloat(values.hourlyRate || 25000),
        location: values.location,
      }
    });

    revalidatePath("/settings");
    revalidatePath("/");
    return { success: true, data: updated };
  } catch (error) {
    console.error("update owner error:", error);
    return { success: false, error: "فشل تحديث البيانات: " + error.message };
  }
}

/**
 * تحديث كلمة المرور
 */
export async function updatePasswordAction(values) {
    try {
        const user = await getAuthUser();
        if (!user) return { success: false, error: "انتهت الجلسة" };

        const owner = await prisma.owner.findUnique({ where: { id: user.id } });
        
        if (owner.password !== values.current_password) {
            return { success: false, error: "كلمة المرور الحالية غير صحيحة" };
        }

        if (values.new_password !== values.confirm_password) {
            return { success: false, error: "كلمة المرور الجديدة غير متطابقة" };
        }

        await prisma.owner.update({
            where: { id: user.id },
            data: { password: values.new_password }
        });

        return { success: true };
    } catch (error) {
        return { success: false, error: "فشل تحديث كلمة المرور" };
    }
}

/**
 * تسجيل الخروج
 */
export async function logoutAction() {
    try {
        const cookieStore = await cookies();
        cookieStore.delete("auth_token");
        return { success: true };
    } catch (error) {
        console.error("logout error:", error);
        return { success: false };
    }
}
