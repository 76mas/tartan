"use server";

import prisma from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

/**
 * جلب تفاصيل الفريق وقائمة اللاعبين المرتبطة به
 */
export async function getTeamFullDetailsAction(teamId) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    const team = await prisma.team.findUnique({
      where: { id: teamId, ownerId: user.id },
    });

    if (!team) return { success: false, error: "الفريق غير موجود" };

    const players = await prisma.player.findMany({
      where: { 
        ownerId: user.id,
        teamName: team.name 
      },
      orderBy: { id: "desc" },
    });

    return { 
      success: true, 
      team, 
      players: players.map(p => ({
        ...p,
        position: p.role,
      }))
    };
  } catch (error) {
    console.error("fetch team details error:", error);
    return { success: false, error: "فشل في تحميل بيانات الفريق" };
  }
}

/**
 * جلب جميع اللاعبين للاختيار من القائمة
 */
export async function getGlobalPlayersAction() {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "غير مصرح لك" };

    const players = await prisma.player.findMany({
      where: { ownerId: user.id },
      orderBy: { name: "asc" }
    });

    return { success: true, data: players };
  } catch (error) {
    return { success: false, error: "فشل جلب قائمة اللاعبين" };
  }
}

/**
 * إضافة لاعب جديد كلياً للتشكيلة
 */
export async function addPlayerToTeamAction(teamName, values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "يرجى تسجيل الدخول" };

    const player = await prisma.player.create({
      data: {
        name: values.name,
        phone: values.phone,
        teamName: teamName,
        role: values.position,
        note: values.note,
        ownerId: user.id,
      },
    });

    revalidatePath("/teams/[teamid]");
    return { success: true, data: player };
  } catch (error) {
    return { success: false, error: "فشل في إضافة اللاعب للتشكيلة" };
  }
}

/**
 * ربط لاعب مسجل مسبقاً بهذا الفريق (تغيير الفريق المرتبط باللاعب)
 */
export async function assignPlayerToTeamAction(playerId, teamName, teamId) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    await prisma.player.updateMany({
      where: { id: playerId, ownerId: user.id },
      data: { teamName: teamName }
    });

    revalidatePath(`/teams/${teamId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: "فشل في تخصيص اللاعب لهذا الفريق" };
  }
}

/**
 * تعديل بيانات لاعب في التشكيلة
 */
export async function updatePlayerInTeamAction(playerId, values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "غير مصرح لك" };

    const player = await prisma.player.updateMany({
      where: { id: playerId, ownerId: user.id },
      data: {
        name: values.name,
        phone: values.phone,
        role: values.position,
        note: values.note,
      },
    });

    revalidatePath("/teams/[teamid]");
    return { success: true, data: player };
  } catch (error) {
    return { success: false, error: "فشل في تحديث البيانات" };
  }
}

/**
 * حذف لاعب (سحبه من التشكيلة أو حذفه نهائياً)
 * ملاحظة: حذف اللاعب هنا يعني حذفه من قاعدة البيانات السجل العام.
 * إذا أردت سحبه فقط، نغير teamName إلى null.
 * لكن حسب طلب المستخدم في صفحات الفريق السابقة، كان يتم الحذف.
 */
export async function deletePlayerFromTeamAction(playerId) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    await prisma.player.deleteMany({
      where: { id: playerId, ownerId: user.id },
    });

    revalidatePath("/teams/[teamid]");
    return { success: true };
  } catch (error) {
    return { success: false, error: "فشل في عملية الحذف" };
  }
}
