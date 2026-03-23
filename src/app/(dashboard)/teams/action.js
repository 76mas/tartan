"use server";

import prisma from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

/**
 * جلب قائمة الفرق المرتبطة بالمستخدم الحالي
 */
export async function getTeamsAction() {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة، يرجى تسجيل الدخول" };

    const teams = await prisma.team.findMany({
      where: { ownerId: user.id },
      orderBy: { id: "desc" },
    });

    return { success: true, data: teams };
  } catch (error) {
    console.error("Fetch teams error:", error);
    return { success: false, error: "فشل في تحميل قائمة الفرق" };
  }
}

/**
 * إضافة فريق جديد للنظام
 */
export async function createTeamAction(values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "يرجى تسجيل الدخول للمتابعة" };

    const team = await prisma.team.create({
      data: {
        name: values.name,
        captainName: values.captainName,
        phone: values.phone,
        ownerId: user.id,
      },
    });

    revalidatePath("/teams");
    return { success: true, data: team };
  } catch (error) {
    console.error("Create team error:", error);
    return { success: false, error: "فشل في إضافة الفريق" };
  }
}

/**
 * تحديث بيانات فريق موجود
 */
export async function updateTeamAction(id, values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "غير مصرح لك بتنفيذ هذا الإجراء" };

    const team = await prisma.team.updateMany({
      where: { 
        id, 
        ownerId: user.id 
      },
      data: {
        name: values.name,
        captainName: values.captainName,
        phone: values.phone,
      },
    });

    revalidatePath("/teams");
    revalidatePath(`/teams/${id}`);
    return { success: true, data: team };
  } catch (error) {
    console.error("Update team error:", error);
    return { success: false, error: "فشل في حماية البيانات" };
  }
}

/**
 * حذف فريق نهائياً من النظام
 */
export async function deleteTeamAction(id) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت صلاحية الجلسة" };

    await prisma.team.deleteMany({
      where: { 
        id, 
        ownerId: user.id 
      },
    });

    revalidatePath("/teams");
    return { success: true };
  } catch (error) {
    console.error("Delete team error:", error);
    return { success: false, error: "لا يمكن حذف الفريق لوجود بيانات مرتبطة به" };
  }
}
