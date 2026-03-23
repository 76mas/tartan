"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

/**
 * تسجيل لاعب جديد في مباراة عامة
 */
export async function registerPlayerAction(gameId, playerData) {
  try {
    const game = await prisma.bookingLink.findUnique({
      where: { id: gameId },
    });

    if (!game) {
      return { success: false, error: "المباراة غير موجودة" };
    }

    // التحقق من العدد
    const getCount = (p) => parseInt(p["كم شخص تحجز؟"]) || 1;
    const currentPlayers = Array.isArray(game.players) ? game.players : [];
    const totalRegisteredCount = currentPlayers.reduce((sum, p) => sum + getCount(p), 0);
    const requestedCount = getCount(playerData);

    if (totalRegisteredCount + requestedCount > game.maxPlayers) {
      return { 
        success: false, 
        error: `عذراً، العدد المتبقي المتاح هو ${game.maxPlayers - totalRegisteredCount} فقط.` 
      };
    }

    // إضافة اللاعب الجديد
    const updatedPlayers = [
      ...currentPlayers,
      {
        ...playerData,
        registeredAt: new Date().toISOString(),
      }
    ];

    await prisma.bookingLink.update({
      where: { id: gameId },
      data: {
        players: updatedPlayers,
      },
    });

    revalidatePath(`/publicgame/${gameId}`);
    return { success: true };
  } catch (error) {
    console.error("registerPlayerAction error:", error);
    return { success: false, error: "فشل التسجيل، يرجى المحاولة لاحقاً" };
  }
}

/**
 * جلب تفاصيل المباراة للجمهور
 */
export async function getPublicGameDetailAction(gameId) {
  try {
    const game = await prisma.bookingLink.findUnique({
      where: { id: gameId },
      include: {
        owner: {
          select: {
            name: true,
          }
        }
      }
    });

    if (!game) return { success: false, error: "المباراة غير موجودة" };

    return { 
      success: true, 
      data: {
        ...game,
        matchTime: game.matchTime.toISOString(),
        createdAt: game.createdAt.toISOString(),
      } 
    };
  } catch (error) {
    return { success: false, error: "فشل جلب البيانات" };
  }
}
