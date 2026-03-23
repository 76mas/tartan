import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "tartan-secret-key-2026-xyz";

/**
 * إنشاء توكن JWT للمستخدم بعد تسجيل الدخول
 */
export async function signJWT(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

/**
 * التحقق من صحة التوكن وفكه
 */
export async function verifyJWT(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

/**
 * الحصول على بيانات صاحب الملعب الحالي (Owner) من الكوكيز
 * تستخدم هذه الدالة في الـ Server Components و الـ Server Actions
 */
export async function getAuthUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) return null;

    const decoded = await verifyJWT(token);
    if (!decoded || !decoded.id) return null;

    // جلب بيانات المستخدم من قاعدة البيانات (لضمان صحتها)
    const user = await prisma.owner.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        name: true,
        courtName: true,
        logo: true,
      }
    });

    return user;
  } catch (error) {
    console.error("Auth helper error:", error);
    return null;
  }
}

/**
 * دالة مساعدة للتأكد من أن المستخدم مسجل دخول (للتحقق السريع)
 */
export async function isAuthenticated() {
  const user = await getAuthUser();
  return !!user;
}
