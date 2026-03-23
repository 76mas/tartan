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

    // 2. حجوزات اليوم
    const bookingsToday = await prisma.booking.count({
      where: { 
        ownerId: user.id,
        startTime: { gte: startOfToday }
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

    // 4. إيرادات الشهر (من جدول الإيرادات + الحجوزات المؤكدة والمنتهية)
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

    const totalRevenueMonth = (revenuesTable._sum.amount || 0) + (bookingsRevenueValue._sum.totalPrice || 0);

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

        weekActivity.push({
            day: days[d.day()],
            mony: (dayRevTable._sum.amount || 0) + (dayRevBook._sum.totalPrice || 0)
        });
    }

    // 6. آخر الحجوزات
    const recentBookings = await prisma.booking.findMany({
      where: { ownerId: user.id },
      orderBy: { startTime: "desc" },
      take: 6
    });

    return {
      success: true,
      data: {
        stats: {
          teams: teamsCount,
          bookingsToday: bookingsToday,
          monthlyExpenses: (expensesMonth._sum.amount || 0).toLocaleString() + " د.ع",
          monthlyRevenues: totalRevenueMonth.toLocaleString() + " د.ع"
        },
        weekActivity,
        recentBookings: recentBookings.map(b => ({
          ...b,
          startTime: b.startTime instanceof Date ? b.startTime.toISOString() : b.startTime,
          endTime: b.endTime instanceof Date ? b.endTime.toISOString() : b.endTime,
        }))
      }
    };
  } catch (error) {
    console.error("getDashboardStatsAction error:", error);
    return { success: false, error: "فشل في تحميل الإحصائيات" };
  }
}
