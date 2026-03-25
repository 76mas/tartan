"use server";

import prisma from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import dayjs from "dayjs";

/**
 * جلب بيانات ملخص لوحة التحكم (الرئيسية)
 */
export async function getDashboardStatsAction() {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "فشلت المصادقة" };

    const now = dayjs();
    const startOfMonth = now.startOf("month").toDate();
    const startOfToday = now.startOf("day").toDate();

    // 1. عدد الفرق
    const teamsCount = await prisma.team.count({
      where: { ownerId: user.id }
    });

    // 2. حجوزات اليوم (عادية + روابط عامة)
    const bookingsTodayCount = await prisma.booking.count({
      where: { 
        ownerId: user.id,
        startTime: { gte: startOfToday }
      }
    });

    const publicGamesTodayCount = await prisma.bookingLink.count({
      where: {
        ownerId: user.id,
        matchTime: { gte: startOfToday }
      }
    });

    // 3. مصروفات الشهر
    const expensesMonth = await prisma.expense.aggregate({
      where: { 
        ownerId: user.id,
        date: { gte: startOfMonth }
      },
      _sum: { amount: true }
    });

    // 4. إيرادات الشهر (من جدول الإيرادات + الحجوزات العادية + الروابط العامة)
    const revenuesTable = await prisma.revenue.aggregate({
      where: { 
        ownerId: user.id,
        date: { gte: startOfMonth }
      },
      _sum: { amount: true }
    });

    const bookingsRevenueValue = await prisma.booking.aggregate({
      where: { 
        ownerId: user.id,
        startTime: { gte: startOfMonth },
        status: { in: ["confirmed", "completed"] }
      },
      _sum: { totalPrice: true }
    });

    // حساب إيرادات الروابط العامة لهذا الشهر
    const publicLinks = await prisma.bookingLink.findMany({
      where: {
        ownerId: user.id,
        matchTime: { gte: startOfMonth }
      }
    });

    let publicLinksRevenue = 0;
    publicLinks.forEach(link => {
      const registeredCount = link.players?.reduce((sum, p) => sum + (parseInt(p["كم شخص تحجز؟"]) || 1), 0) || 0;
      publicLinksRevenue += (link.price || 0) * registeredCount;
    });

    const totalRevenueMonth = (revenuesTable._sum.amount || 0) + (bookingsRevenueValue._sum.totalPrice || 0) + publicLinksRevenue;

    // 5. نشاط الأسبوع (للرسم البياني)
    const days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const weekActivity = [];
    
    for (let i = 6; i >= 0; i--) {
        const d = now.subtract(i, "day");
        const dayStart = d.startOf("day").toDate();
        const dayEnd = d.endOf("day").toDate();

        const dayRevTable = await prisma.revenue.aggregate({
            where: { ownerId: user.id, date: { gte: dayStart, lte: dayEnd } },
            _sum: { amount: true }
        });

        const dayRevBook = await prisma.booking.aggregate({
            where: { 
                ownerId: user.id, 
                startTime: { gte: dayStart, lte: dayEnd }, 
                status: { in: ["confirmed", "completed"] }
            },
            _sum: { totalPrice: true }
        });

        // إيرادات الروابط العامة لليوم المحدد
        const dayPublicLinks = await prisma.bookingLink.findMany({
          where: {
             ownerId: user.id,
             matchTime: { gte: dayStart, lte: dayEnd }
          }
        });

        let dayPublicRev = 0;
        dayPublicLinks.forEach(link => {
          const registeredCount = link.players?.reduce((sum, p) => sum + (parseInt(p["كم شخص تحجز؟"]) || 1), 0) || 0;
          dayPublicRev += (link.price || 0) * registeredCount;
        });

        weekActivity.push({
            day: days[d.day()],
            mony: (dayRevTable._sum.amount || 0) + (dayRevBook._sum.totalPrice || 0) + dayPublicRev
        });
    }

    // 6. آخر الحجوزات (دمج العادي والعام)
    const recentRegular = await prisma.booking.findMany({
      where: { ownerId: user.id },
      orderBy: { startTime: "desc" },
      take: 6
    });

    const recentPublic = await prisma.bookingLink.findMany({
      where: { ownerId: user.id },
      orderBy: { matchTime: "desc" },
      take: 6
    });

    const allRecent = [
      ...recentRegular.map(b => ({
         id: b.id,
         team1: b.team1,
         team2: b.team2,
         phone: b.phone,
         startTime: b.startTime.toISOString(),
         totalPrice: b.totalPrice,
         status: b.status,
         type: 'regular'
      })),
      ...recentPublic.map(l => {
         const registeredCount = l.players?.reduce((sum, p) => sum + (parseInt(p["كم شخص تحجز؟"]) || 1), 0) || 0;
         return {
           id: l.id,
           team1: l.title,
           team2: "رابط عام",
           phone: "متعدد",
           startTime: l.matchTime.toISOString(),
           totalPrice: (l.price || 0) * registeredCount,
           status: "public",
           type: 'public'
         }
      })
    ].sort((a, b) => new Date(b.startTime) - new Date(a.startTime)).slice(0, 6);

    return {
      success: true,
      data: {
        stats: {
          teams: teamsCount,
          bookingsToday: bookingsTodayCount + publicGamesTodayCount,
          monthlyExpenses: (expensesMonth._sum.amount || 0).toLocaleString() + " د.ع",
          monthlyRevenues: totalRevenueMonth.toLocaleString() + " د.ع"
        },
        weekActivity,
        recentBookings: allRecent
      }
    };
  } catch (error) {
    console.error("getDashboardStatsAction error:", error);
    return { success: false, error: "فشل في تحميل الإحصائيات" };
  }
}
