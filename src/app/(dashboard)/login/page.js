"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Form,
  Input,
  Button,
  Card,
  Typography,
  Space,
  Checkbox,
  message,
} from "antd";
import {
  UserOutlined,
  LockOutlined,
  LoginOutlined,
  SafetyCertificateOutlined,
  GoogleOutlined,
  FacebookOutlined,
} from "@ant-design/icons";
import { loginAction } from "./action";

const { Title, Text, Link } = Typography;

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      // استدعاء الـ Server Action للمصادقة
      const res = await loginAction(values);

      if (res.success) {
        messageApi.success("تم تسجيل الدخول بنجاح! جاري توجيهك...");
        setTimeout(() => {
          // التوجيه للوحة التحكم مباشرة عند النجاح
          window.location.href = "/";
        }, 800);
      } else {
        messageApi.error(
          res.error || "خطأ في تسجيل الدخول، يرجى المحاولة مرة أخرى",
        );
      }
    } catch (err) {
      console.error(err);
      messageApi.error("حدث خطأ غير متوقع في النظام");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
        position: "fixed", // لضمان تغطية الشاشة بالكامل وعدم التأثر بمساحات الـ Layout
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999, // ليكون فوق جميع العناصر
        padding: "20px",
      }}
    >
      {contextHolder}

      {/* خلفية جمالية */}
      <div
        style={{
          position: "absolute",
          top: "-10%",
          right: "-10%",
          width: "500px",
          height: "500px",
          background:
            "radial-gradient(circle, rgba(79,125,243,0.1) 0%, rgba(79,125,243,0) 70%)",
          borderRadius: "50%",
          filter: "blur(60px)",
          zIndex: 0,
        }}
      />

      <Card
        style={{
          width: 440,
          borderRadius: 24,
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
          border: "1px solid rgba(255,255,255,0.05)",
          background: "rgba(255, 255, 255, 0.02)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          zIndex: 1,
        }}
        bodyStyle={{ padding: "40px" }}
      >
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <img
            src="/image/logo.jpg"
            alt="Logo"
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              display: "block",
              margin: "0 auto 20px",
              objectFit: "cover",
              background: "#fff",
              boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
            }}
          />
          <Title
            level={2}
            style={{ color: "#fff", margin: 0, fontWeight: 800 }}
          >
            ترتان
          </Title>
          <Text style={{ color: "rgba(255,255,255,0.45)", fontSize: 13 }}>
            إدارة الملاعب والبطولات وصناعة الفرق
          </Text>
        </div>

        <Form
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
          size="large"
          initialValues={{ email: "admin@tartan.com" }}
        >
          <Form.Item
            name="email"
            label={
              <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 13 }}>
                البريد الإلكتروني
              </Text>
            }
            rules={[
              { required: true, message: "يرجى إدخال البريد الإلكتروني" },
            ]}
          >
            <Input
              prefix={
                <UserOutlined style={{ color: "rgba(255,255,255,0.3)" }} />
              }
              placeholder="admin@tartan.com"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12,
                color: "#fff",
                height: 48,
              }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label={
              <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 13 }}>
                كلمة المرور
              </Text>
            }
            rules={[{ required: true, message: "يرجى إدخال كلمة المرور" }]}
            style={{ marginBottom: 12 }}
          >
            <Input.Password
              prefix={
                <LockOutlined style={{ color: "rgba(255,255,255,0.3)" }} />
              }
              placeholder="••••••••"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12,
                color: "#fff",
                height: 48,
              }}
            />
          </Form.Item>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 24,
              alignItems: "center",
            }}
          >
            <Checkbox style={{ color: "rgba(255,255,255,0.45)", fontSize: 13 }}>
              تذكرني
            </Checkbox>
            <Link style={{ fontSize: 13, color: "#4f7df3" }}>
              نسيت كلمة المرور؟
            </Link>
          </div>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{
                height: 48,
                borderRadius: 12,
                background: "linear-gradient(135deg, #4f7df3, #7c5cbf)",
                border: "none",
                fontWeight: 700,
                fontSize: 16,
                boxShadow: "0 10px 20px -5px rgba(79,125,243,0.4)",
              }}
            >
              تسجيل الدخول
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: "center", marginTop: 24 }}>
          <Text style={{ color: "rgba(255,255,255,0.45)", fontSize: 12 }}>
            نظام إدارة ترتان - النسخة 1.0.0
          </Text>
        </div>
      </Card>

      <style jsx global>{`
        input::placeholder {
          color: rgba(255, 255, 255, 0.2) !important;
        }
        .ant-form-item-label > label {
          color: rgba(255, 255, 255, 0.7) !important;
        }
        .ant-form-item-explain-error {
          font-size: 12px;
          margin-top: 4px;
        }
        .ant-checkbox-wrapper:hover .ant-checkbox-inner {
          border-color: #4f7df3;
        }
        .ant-checkbox-checked .ant-checkbox-inner {
          background-color: #4f7df3;
          border-color: #4f7df3;
        }
      `}</style>
    </div>
  );
}
