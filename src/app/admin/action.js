"use server";

import prisma from "@/lib/prisma";
import { getAuthAdmin } from "@/lib/auth_admin";
import { revalidatePath } from "next/cache";
import { hash } from "bcryptjs";


/**
 * جلب إحصائيات النظام للسوبر أدمن
 */
export async function getAdminStatsAction() {
  try {
    const admin = await getAuthAdmin();
    if (!admin) return { success: false, error: "غير مصرح" };

    const totalOwners = await prisma.owner.count();
    
    // إجمالي الحجوزات (العادية + العامة)
    const [regularBookingsCount, publicLinks] = await Promise.all([
      prisma.booking.count(),
      prisma.bookingLink.findMany({ select: { players: true } })
    ]);

    const totalBookings = regularBookingsCount + publicLinks.length;

    // حساب إجمالي اللاعبين من الحجوزات العامة (حقل players هو JSON array)
    let totalPlayers = 0;
    publicLinks.forEach(link => {
      if (link.players && Array.isArray(link.players)) {
        totalPlayers += link.players.length;
      }
    });
    
    // جلب نمو الملاعب (عدد الملاعب المنضمة كل شهر)
    const owners = await prisma.owner.findMany({
        select: { createdAt: true }
    });

    const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    const currentYear = new Date().getFullYear();
    
    // تجميع الملاعب حسب الشهر للسنة الحالية
    const monthlyStats = months.map((month, index) => {
        const count = owners.filter(o => {
            const d = new Date(o.createdAt);
            return d.getMonth() === index && d.getFullYear() === currentYear;
        }).length;
        return { name: month, courts: count };
    });

    // حساب نسبة الزيادة لهذا الشهر مقارنة بالشهر السابق (بشكل بسيط)
    const currentMonth = new Date().getMonth();
    const thisMonthCount = monthlyStats[currentMonth].courts;
    const lastMonthCount = currentMonth > 0 ? monthlyStats[currentMonth - 1].courts : 0;
    const trend = lastMonthCount === 0 ? (thisMonthCount > 0 ? 100 : 0) : Math.round(((thisMonthCount - lastMonthCount) / lastMonthCount) * 100);

    return {
      success: true,
      data: {
        totalOwners,
        totalBookings,
        totalPlayers,
        avgBookings: totalOwners ? Math.round(totalBookings / totalOwners) : 0,
        monthlyStats,
        trend
      }
    };
  } catch (error) {
    console.error("fetch admin stats error:", error);
    return { success: false, error: "فشل جلب الإحصائيات" };
  }
}

/**
 * جلب قائمة الملاعب (أصحاب الملاعب)
 */
export async function getOwnersAction() {
  try {
    const admin = await getAuthAdmin();
    if (!admin) return { success: false, error: "انتهت الجلسة" };

    const owners = await prisma.owner.findMany({
      orderBy: { id: "desc" },
      select: {
          id: true,
          name: true,
          email: true,
          courtName: true,
          isActive: true,
          phone: true,
          location: true,
          hourlyRate: true,
          _count: {
              select: { 
                  bookings: true,
                  bookingLinks: true
              }
          }
      }
    });

    return { success: true, data: owners };
  } catch (error) {
    return { success: false, error: "فشل جلب قائمة الملاعب" };
  }
}

/**
 * إنشاء صاحب ملعب جديد
 */
export async function createOwnerAction(values) {
  try {
    const admin = await getAuthAdmin();
    if (!admin) return { success: false, error: "غير مصرح لك" };

    const hashedPassword = await hash(values.password, 10);

    const owner = await prisma.owner.create({
      data: {
        email: values.email,
        password: hashedPassword,
        name: values.name,
        courtName: values.courtName,
        phone: values.phone,
        location: values.location,
        hourlyRate: parseFloat(values.hourlyRate || 25000),
      }
    });

    revalidatePath("/admin/courts");
    return { success: true, data: owner };
  } catch (error) {
    console.error("create owner error:", error);
    if (error.code === 'P2002') return { success: false, error: "البريد الإلكتروني مستخدم بالفعل" };
    return { success: false, error: "فشل إنشاء الحساب" };
  }
}

/**
 * حذف صاحب ملعب
 */
export async function deleteOwnerAction(id) {
    try {
        const admin = await getAuthAdmin();
        if (!admin) return { success: false, error: "إجراء غير مصرح" };

        // ملاحظة: قد يحتاج حذف صاحب الملعب لحذف كافة بياناته المرتبطة (Cascading) 
        // أو التحقق من وجود حجوزات جارية.
        await prisma.owner.delete({
            where: { id }
        });
        revalidatePath("/admin/courts");
        return { success: true };
    } catch (error) {
        return { success: false, error: "فشل حذف الحساب. تأكد من عدم وجود بيانات مرتبطة." };
    }
}

/**
 * تحديث بيانات صاحب ملعب من قبل السوبر أدمن
 */
export async function updateOwnerAction(id, values) {
    try {
        const admin = await getAuthAdmin();
        if (!admin) return { success: false, error: "غير مصرح" };

        const data = {
            email: values.email,
            name: values.name,
            courtName: values.courtName,
            phone: values.phone,
            location: values.location,
            hourlyRate: parseFloat(values.hourlyRate)
        };

        // إذا تم إدخال كلمة مرور جديدة، نقوم بتشفيرها
        if (values.password && values.password.trim() !== "") {
            data.password = await hash(values.password, 10);
        }

        await prisma.owner.update({
            where: { id },
            data
        });

        revalidatePath("/admin/courts");
        return { success: true };
    } catch (error) {
        console.error("update owner error:", error);
        return { success: false, error: "فشل تحديث بيانات الحساب" };
    }
}

/**
 * تبديل حالة تفعيل صاحب ملعب (نشط/غير نشط)
 */
export async function toggleOwnerStatusAction(id, currentStatus) {
    try {
        const admin = await getAuthAdmin();
        if (!admin) return { success: false, error: "غير مصرح" };

        await prisma.owner.update({
            where: { id },
            data: { isActive: !currentStatus }
        });

        revalidatePath("/admin/courts");
        return { success: true };
    } catch (error) {
        return { success: false, error: "فشل تغيير حالة الحساب" };
    }
}

/**
 * تحديث بيانات المسؤول
 */
export async function updateAdminAction(values) {
    try {
        const admin = await getAuthAdmin();
        if (!admin) return { success: false, error: "غير مصرح" };

        const updated = await prisma.admin.update({
            where: { id: admin.id },
            data: {
                name: values.name,
                username: values.username
            }
        });

        revalidatePath("/admin/settings");
        return { success: true, data: updated };
    } catch (error) {
        return { success: false, error: "فشل التحديث" };
    }
}

/**
 * تغيير كلمة مرور المسؤول
 */
export async function updateAdminPasswordAction(values) {
    try {
        const admin = await getAuthAdmin();
        if (!admin) return { success: false, error: "غير مصرح" };

        const currentAdmin = await prisma.admin.findUnique({ where: { id: admin.id } });
        
        if (currentAdmin.password !== values.currentPassword) {
            return { success: false, error: "كلمة المرور الحالية غير صحيحة" };
        }

        if (values.newPassword !== values.confirmPassword) {
            return { success: false, error: "كلمة المرور الجديدة غير متطابقة" };
        }

        await prisma.admin.update({
            where: { id: admin.id },
            data: { password: values.newPassword }
        });

        return { success: true };
    } catch (error) {
        return { success: false, error: "فشل تحديث كلمة المرور" };
    }
}
