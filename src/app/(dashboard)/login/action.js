"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { signJWT } from "@/lib/auth";
import { cookies } from "next/headers";

export async function loginAction(values) {
  const { email, password } = values;

  if (!email || !password) {
    return { success: false, error: "يرجى إدخال البريد الإلكتروني وكلمة المرور" };
  }

  try {
    // البحث عن صاحب الملعب (Owner)
    const owner = await prisma.owner.findUnique({
      where: { email },
    });

    if (!owner) {
      return { success: false, error: "الحساب غير موجود، يرجى التأكد من البيانات" };
    }

    // التحقق من كلمة المرور
    if (!owner.password) return { success: false, error: "الملف الشخصي غير مكتمل" };
    
    const isValid = await bcrypt.compare(password, owner.password);
    if (!isValid) {
      return { success: false, error: "كلمة المرور غير صحيحة" };
    }

    // توليد التوكن باستخدام الفنكشن المركزية في lib/auth.js
    const token = await signJWT({
      id: owner.id,
      email: owner.email,
      name: owner.name,
    });

    // تعيين الكوكي
    const cookieStore = await cookies();
    cookieStore.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return { success: true };
  } catch (error) {
    console.error("Login Action Error:", error);
    return { success: false, error: "حدث خطأ غير متوقع في النظام" };
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("auth_token");
  return { success: true };
}
