"use server";

import prisma from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

/**
 * جلب جميع الحجوزات الخاصة بالمالك
 */
export async function getBookingsAction() {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "فشلت المصادقة" };

    const bookings = await prisma.booking.findMany({
      where: { ownerId: user.id },
      orderBy: { startTime: "asc" },
    });

    return {
      success: true,
      data: bookings.map((b) => ({
        ...b,
        startTime: b.startTime.toISOString(),
        endTime: b.endTime.toISOString(),
      })),
    };
  } catch (error) {
    console.error("fetch bookings error:", error);
    return { success: false, error: "فشل في تحميل الحجوزات" };
  }
}

/**
 * جلب قائمة الفرق للمالك لغرض الاختيار في المودال
 */
export async function getTeamsForBookingAction() {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    const teams = await prisma.team.findMany({
      where: { ownerId: user.id },
      select: { name: true },
    });

    return { success: true, data: teams };
  } catch (error) {
    return { success: false, error: "فشل جلب الفرق" };
  }
}

/**
 * إضافة حجز جديد
 */
export async function createBookingAction(values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "يرجى تسجيل الدخول" };

    console.log("createBookingAction - Data to create:", {
      team1: values.team1,
      team2: values.team2,
      startTime: values.startTime,
      endTime: values.endTime,
    });

    const booking = await prisma.booking.create({
      data: {
        team1: values.team1,
        team2: values.team2,
        phone: values.phone || "",
        startTime: new Date(values.startTime),
        endTime: new Date(values.endTime),
        totalPrice: parseFloat(values.totalPrice || 0),
        status: values.status || "confirmed",
        note: values.note,
        ownerId: user.id,
      },
    });

    revalidatePath("/booking");
    revalidatePath("/");
    return { success: true, data: booking };
  } catch (error) {
    console.error("create booking error final:", error);
    return { success: false, error: "فشل الحجز: " + error.message };
  }
}

/**
 * تحديث بيانات حجز
 */
export async function updateBookingAction(id, values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "غير مصرح لك" };

    await prisma.booking.updateMany({
      where: { id, ownerId: user.id },
      data: {
        team1: values.team1,
        team2: values.team2,
        phone: values.phone || "",
        startTime: new Date(values.startTime),
        endTime: new Date(values.endTime),
        totalPrice: parseFloat(values.totalPrice),
        status: values.status || "confirmed",
        note: values.note,
      },
    });

    revalidatePath("/booking");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("update booking error:", error);
    return { success: false, error: "فشل في حفظ التعديلات" };
  }
}

/**
 * تحديث حالة حجز فقط
 */
export async function updateBookingStatusAction(id, status) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    await prisma.booking.updateMany({
      where: { id, ownerId: user.id },
      data: { status },
    });

    revalidatePath("/booking");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { success: false, error: "فشل في تحديث الحالة" };
  }
}

/**
 * حذف حجز
 */
export async function deleteBookingAction(id) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    await prisma.booking.deleteMany({
      where: { id, ownerId: user.id },
    });

    revalidatePath("/booking");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { success: false, error: "فشل في الحذف" };
  }
}

/**
 * جلب روابط الحجز العامة للمالك
 */
export async function getBookingLinksAction() {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    const links = await prisma.bookingLink.findMany({
      where: { ownerId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return { 
      success: true, 
      data: links.map(l => ({
        ...l,
        matchTime: l.matchTime.toISOString(),
        matchEndTime: l.matchEndTime ? l.matchEndTime.toISOString() : null,
      })) 
    };
  } catch (error) {
    console.error("getBookingLinksAction error:", error);
    return { success: false, error: "فشل جلب روابط الحجز" };
  }
}

/**
 * إنشاء رابط حجز عام جديد
 */
export async function createBookingLinkAction(values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    const link = await prisma.bookingLink.create({
      data: {
        title: values.title,
        description: values.description,
        location: values.location,
        price: parseFloat(values.price || 10000),
        matchTime: new Date(values.matchTime),
        matchEndTime: values.matchEndTime ? new Date(values.matchEndTime) : null,
        maxPlayers: parseInt(values.maxPlayers || 26),
        ownerId: user.id,
        questions: values.questions || [], // حفظ الأسئلة الإضافية
        players: [], // مصفوفة فارغة افتراضياً
      },
    });

    revalidatePath("/booking");
    return { success: true, data: link };
  } catch (error) {
    console.error("createBookingLinkAction error:", error);
    return { success: false, error: "فشل إنشاء الرابط" };
  }
}

/**
 * حذف رابط حجز عام
 */
export async function deleteBookingLinkAction(id) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    await prisma.bookingLink.deleteMany({
      where: { id, ownerId: user.id },
    });

    revalidatePath("/booking");
    return { success: true };
  } catch (error) {
    console.error("deleteBookingLinkAction error:", error);
    return { success: false, error: "فشل الحذف" };
  }
}

/**
 * جلب تفاصيل الرابط العام والأشخاص المسجلين للمالك
 */
export async function getBookingLinkDetailAction(id) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    const link = await prisma.bookingLink.findFirst({
      where: { id, ownerId: user.id },
    });

    if (!link) return { success: false, error: "الرابط غير موجود" };

    return { 
      success: true, 
      data: {
        ...link,
        matchTime: link.matchTime.toISOString(),
        createdAt: link.createdAt.toISOString()
      } 
    };
  } catch (error) {
    console.error("getBookingLinkDetailAction error:", error);
    return { success: false, error: "فشل جلب التفاصيل" };
  }
}
