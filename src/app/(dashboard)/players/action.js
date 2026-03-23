"use server";

import prisma from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

/**
 * جلب قائمة اللاعبين الخاصة بصاحب الملعب الحالي
 */
export async function getPlayersAction() {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "غير مصرح لك بالوصول" };

    const players = await prisma.player.findMany({
      where: { ownerId: user.id },
      orderBy: { id: "desc" },
    });

    return { success: true, data: players };
  } catch (error) {
    console.error("fetch players error:", error);
    return { success: false, error: "فشل في جلب قائمة اللاعبين" };
  }
}

/**
 * إضافة لاعب جديد مرتبط بحساب صاحب الملعب
 */
export async function createPlayerAction(values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "يرجى تسجيل الدخول أولاً" };

    const newPlayer = await prisma.player.create({
      data: {
        name: values.name,
        phone: values.phone,
        teamName: values.team, // في الـ Schema الحقل هو teamName
        note: values.note,
        role: values.position, // في الـ Schema الحقل هو role (المركز)
        ownerId: user.id,
      },
    });

    revalidatePath("/players");
    return { success: true, data: newPlayer };
  } catch (error) {
    console.error("create player error:", error);
    return { success: false, error: "فشل في إضافة اللاعب" };
  }
}

/**
 * تحديث بيانات لاعب موجود
 */
export async function updatePlayerAction(id, values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة، يرجى إعادة تسجيل الدخول" };

    const updatedPlayer = await prisma.player.updateMany({
      where: { 
        id: id,
        ownerId: user.id // التأكد من أن صاحب الملعب هو من يقوم بالتعديل
      },
      data: {
        name: values.name,
        phone: values.phone,
        teamName: values.team,
        note: values.note,
        role: values.position,
      },
    });

    revalidatePath("/players");
    return { success: true, data: updatedPlayer };
  } catch (error) {
    console.error("update player error:", error);
    return { success: false, error: "فشل في تحديث بيانات اللاعب" };
  }
}

/**
 * حذف لاعب من السجل
 */
export async function deletePlayerAction(id) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "غير مصرح لك بهذا الإجراء" };

    await prisma.player.deleteMany({
      where: { 
        id: id,
        ownerId: user.id 
      },
    });

    revalidatePath("/players");
    return { success: true };
  } catch (error) {
    console.error("delete player error:", error);
    return { success: false, error: "فشل في عملية الحذف" };
  }
}
