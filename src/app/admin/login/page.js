"use client";
import { useState } from "react";
import { Form, Input, Button, Card, Typography,Spin, message } from "antd";
import { UserOutlined, LockOutlined, SafetyOutlined } from "@ant-design/icons";
import { adminLoginAction, createInitialAdminAction } from "./action";
import { useRouter } from "next/navigation";

const { Title, Text } = Typography;

export default function AdminLoginPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onFinish = async (values) => {
    setLoading(true);
    const res = await adminLoginAction(values);
    if (res.success) {
      message.success("مرحباً بك في لوحة تحكم النظام");
      router.push("/admin");
    } else {
      message.error(res.error);
    }
    setLoading(false);
  };

  const handleCreateTempAdmin = async () => {
    setLoading(true);
    const res = await createInitialAdminAction();
    if (res.success) {
      message.success("تم تشغيل الحساب التجريبي: admin / password123");
    } else {
      message.error(res.error);
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
      padding: 20
    }}>
      <Card
        style={{
          width: 400,
          borderRadius: 20,
          boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
          border: "1px solid rgba(255,255,255,0.05)",
          background: "rgba(30, 41, 59, 0.8)",
          backdropFilter: "blur(10px)"
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <div style={{
            width: 60,
            height: 60,
            borderRadius: 16,
            background: "linear-gradient(135deg, #6366f1, #a855f7)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
            color: "#fff",
            marginBottom: 16,
            boxShadow: "0 8px 16px rgba(99, 102, 241, 0.4)"
          }}>
            <SafetyOutlined />
          </div>
          <Title level={3} style={{ color: "#fff", margin: 0 }}>نظام الإشراف العام</Title>
          <Text style={{ color: "#94a3b8" }}>لوحة تحكم السوبر أدمن - تارتان</Text>
        </div>

        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="username"
            rules={[{ required: true, message: "أدخل اسم المستخدم" }]}
          >
            <Input
              prefix={<UserOutlined style={{ color: "#6366f1" }} />}
              placeholder="اسم المستخدم"
              style={{
                height: 48,
                borderRadius: 12,
                background: "rgba(15, 23, 42, 0.5)",
                border: "1px solid #334155",
                color: "#fff"
              }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: "أدخل كلمة المرور" }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: "#6366f1" }} />}
              placeholder="كلمة المرور"
              style={{
                height: 48,
                borderRadius: 12,
                background: "rgba(15, 23, 42, 0.5)",
                border: "1px solid #334155",
                color: "#fff"
              }}
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
            style={{
              height: 48,
              borderRadius: 12,
              background: "linear-gradient(135deg, #6366f1, #a855f7)",
              border: "none",
              fontSize: 16,
              fontWeight: 700,
              marginTop: 10
            }}
          >
            تسجيل دخول المسؤول
          </Button>

          <Button
            type="text"
            block
            onClick={handleCreateTempAdmin}
            style={{ color: "#94a3b8", marginTop: 20 }}
          >
             تشغيل تهيئة الحساب الأولي؟
          </Button>
        </Form>
      </Card>

      <style jsx global>{`
        input::placeholder { color: #64748b !important; }
        .ant-input-affix-wrapper-focused { border-color: #6366f1 !important; box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2) !important; }
      `}</style>
    </div>
  );
}
