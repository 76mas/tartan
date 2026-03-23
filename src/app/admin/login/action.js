"use server";
import prisma from "@/lib/prisma";
import { signAdminJWT } from "@/lib/auth_admin";
import { cookies } from "next/headers";
import { getAuthAdmin } from "@/lib/auth_admin";

export async function adminLoginAction(values) {
  try {
    const { username, password } = values;

    const admin = await prisma.admin.findUnique({
      where: { username },
    });

    console.log("admin",admin);
    // if (!admin || admin.password !== password) {
    //   return { success: false, error: "اسم المستخدم أو كلمة المرور غير صحيحة" };
    // }

    const token = await signAdminJWT({
      id: admin.id,
      username: admin.username,
    });
    const cookieStore = await cookies();
    cookieStore.set("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24, // 1 day
    });

    return { success: true };
  } catch (error) {
    console.error("Admin login error:", error);
    return { success: false, error: "فشل تسجيل الدخول" };
  }
}

/**
 * دالة مؤقتة لإنشاء مسؤول (لغرض التجربة)
 */
export async function createInitialAdminAction() {
  try {
    const admin = await prisma.admin.upsert({
      where: { username: "admin" },
      update: {},
      create: {
        username: "admin",
        password: "password123",
        name: "محمود عباس",
      },
    });
    return { success: true, admin };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function adminLogoutAction() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete("admin_token");
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

/**
 * دالة للتحقق من الجلسة (للمكونات العميل)
 */
export async function getAuthAdminAction() {
  try {
    const admin = await getAuthAdmin();
    if (admin) return { success: true, data: admin };
    return { success: false };
  } catch (error) {
    return { success: false };
  }
}
