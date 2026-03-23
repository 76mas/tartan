"use client";
import { useState, useEffect } from "react";
import {
  Typography,
  Card,
  Form,
  Input,
  Button,
  Row,
  Col,
  Tabs,
  Avatar,
  message,
  Divider,
  Tag,
} from "antd";
import {
  UserOutlined,
  LockOutlined,
  SafetyCertificateOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import { updateAdminAction, updateAdminPasswordAction } from "../action";
import { getAuthAdminAction } from "../login/action";

const { Title, Text } = Typography;

export default function AdminSettingsPage() {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [passForm] = Form.useForm();

  useEffect(() => {
    fetchAdmin();
  }, []);

  const fetchAdmin = async () => {
    const res = await getAuthAdminAction();
    if (res.success && res.data) {
      setAdmin(res.data);
      form.setFieldsValue(res.data);
    }
  };

  const onUpdateProfile = async (values) => {
    setLoading(true);
    const res = await updateAdminAction(values);
    if (res.success) {
      message.success("تم تحديث البيانات بنجاح");
      fetchAdmin();
    } else {
      message.error(res.error);
    }
    setLoading(false);
  };

  const onUpdatePassword = async (values) => {
    setLoading(true);
    const res = await updateAdminPasswordAction(values);
    if (res.success) {
      message.success("تم تغيير كلمة المرور بنجاح");
      passForm.resetFields();
    } else {
      message.error(res.error);
    }
    setLoading(false);
  };

  const ProfileTab = (
    <div style={{ maxWidth: 600 }}>
      <Form
        form={form}
        layout="vertical"
        onFinish={onUpdateProfile}
        requiredMark={false}
      >
        <Form.Item
          name="name"
          label={<Text strong>الاسم الكامل</Text>}
          rules={[{ required: true }]}
        >
          <Input
            prefix={<UserOutlined />}
            placeholder="محمود عباس"
            style={{ height: 45, borderRadius: 10 }}
          />
        </Form.Item>

        <Form.Item
          name="username"
          label={<Text strong>اسم المستخدم</Text>}
          rules={[{ required: true }]}
        >
          <Input
            prefix={<SafetyCertificateOutlined />}
            placeholder="admin"
            style={{ height: 45, borderRadius: 10 }}
          />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          loading={loading}
          icon={<SaveOutlined />}
          style={{
            height: 45,
            borderRadius: 10,
            background: "#6366f1",
            border: "none",
            fontWeight: 700,
            paddingInline: 30,
            marginTop: 10,
          }}
        >
          حفظ التغييرات
        </Button>
      </Form>
    </div>
  );

  const PasswordTab = (
    <div style={{ maxWidth: 600 }}>
      <Form
        form={passForm}
        layout="vertical"
        onFinish={onUpdatePassword}
        requiredMark={false}
      >
        <Form.Item
          name="currentPassword"
          label={<Text strong>كلمة المرور الحالية</Text>}
          rules={[{ required: true, message: "هذا الحقل مطلوب" }]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            style={{ height: 45, borderRadius: 10 }}
          />
        </Form.Item>

        <Divider style={{ margin: "24px 0" }} />

        <Form.Item
          name="newPassword"
          label={<Text strong>كلمة المرور الجديدة</Text>}
          rules={[
            { required: true, min: 6, message: "أدخل 6 خانات على الأقل" },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            style={{ height: 45, borderRadius: 10 }}
          />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label={<Text strong>تأكيد كلمة المرور الجديدة</Text>}
          rules={[{ required: true }]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            style={{ height: 45, borderRadius: 10 }}
          />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          loading={loading}
          danger
          style={{
            height: 45,
            borderRadius: 10,
            fontWeight: 700,
            paddingInline: 30,
            marginTop: 10,
          }}
        >
          تغيير كلمة المرور
        </Button>
      </Form>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>
          إعدادات السوبر أدمن
        </Title>
        <Text style={{ color: "#94a3b8" }}>
          تعديل بيانات الدخول وتأمين نظام تارتان
        </Text>
      </div>

      <Card
        bordered={false}
        style={{ borderRadius: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}
      >
        <Row gutter={48}>
          <Col xs={24} md={8} lg={6}>
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <Avatar
                size={100}
                icon={<UserOutlined />}
                style={{
                  background: "#f1f5f9",
                  color: "#6366f1",
                  border: "2px solid #e2e8f0",
                }}
              />
              <Title level={4} style={{ marginTop: 16, marginBottom: 4 }}>
                {admin?.name}
              </Title>
              <Tag
                color="indigo"
                style={{
                  borderRadius: 20,
                  border: "none",
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "2px 12px",
                }}
              >
                مسؤول النظام العام
              </Tag>

              <div style={{ marginTop: 32, textAlign: "right" }}>
                <div
                  style={{
                    background: "#f8fafc",
                    padding: 16,
                    borderRadius: 12,
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <Text
                    style={{ color: "#64748b", fontSize: 13, display: "block" }}
                  >
                    حالة الحساب
                  </Text>
                  <Text strong style={{ color: "#10b981" }}>
                    ✓ مفعل ونشط
                  </Text>
                </div>
              </div>
            </div>
          </Col>

          <Col xs={24} md={16} lg={18}>
            <Tabs
              defaultActiveKey="1"
              items={[
                { key: "1", label: "الحساب الشخصي", children: ProfileTab },
                { key: "2", label: "الأمان والحماية", children: PasswordTab },
              ]}
              style={{ paddingBottom: 20 }}
            />
          </Col>
        </Row>
      </Card>
    </div>
  );
}
