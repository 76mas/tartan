"use client";
import { useState, useEffect } from "react";
import {
  Typography,
  Form,
  Input,
  Button,
  Tabs,
  Card,
  Avatar,
  Divider,
  Row,
  Col,
  message,
  Tooltip,
} from "antd";
import {
  UserOutlined,
  LockOutlined,
  SafetyCertificateOutlined,
  CameraOutlined,
  PhoneOutlined,
  MailOutlined,
  SaveOutlined,
  ShopOutlined,
  ClockCircleOutlined,
  DollarOutlined,
} from "@ant-design/icons";
import { getOwnerAction, updateOwnerAction, updatePasswordAction } from "./action";

const { Title, Text } = Typography;

export default function SettingsPage() {
  const [profileForm] = Form.useForm();
  const [fieldForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [passForm] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [owner, setOwner] = useState(null);
  const [tabPos, setTabPos] = useState("right");

  useEffect(() => {
    const handleResize = () => {
      setTabPos(window.innerWidth < 768 ? "top" : "right");
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    fetchOwner();
  }, []);

  const fetchOwner = async () => {
    setLoading(true);
    const res = await getOwnerAction();
    if (res.success) {
      setOwner(res.data);
      profileForm.setFieldsValue(res.data);
      fieldForm.setFieldsValue({
        fieldName: res.data.courtName,
        price: res.data.hourlyRate,
        location: res.data.location,
      });
    }
    setLoading(false);
  };

  const onUpdateProfile = async (values) => {
    setLoading(true);
    const res = await updateOwnerAction({
        ...owner,
        name: values.name,
        email: values.email,
        phone: values.phone,
    });
    if (res.success) {
      messageApi.success("تم تحديث الملف الشخصي بنجاح ✓");
      fetchOwner();
    } else {
      messageApi.error(res.error);
    }
    setLoading(false);
  };

  const onUpdateField = async (values) => {
    setLoading(true);
    const res = await updateOwnerAction({
        ...owner,
        courtName: values.fieldName,
        hourlyRate: values.price,
        location: values.location,
    });
    if (res.success) {
      messageApi.success("تم تحديث إعدادات الملعب بنجاح ✓");
      fetchOwner();
    } else {
      messageApi.error(res.error);
    }
    setLoading(false);
  };

  const onUpdatePassword = async (values) => {
    setLoading(true);
    const res = await updatePasswordAction(values);
    if (res.success) {
      messageApi.success("تم تحديث كلمة المرور بنجاح ✓");
      passForm.resetFields();
    } else {
      messageApi.error(res.error);
    }
    setLoading(false);
  };

  const TabLabel = ({ icon, label, desc }) => {
    const Icon = () => (
      <div className="w-10 h-10 p-0 !m-0 rounded-xl  flex items-center justify-center text-blue-500 text-lg">
        {icon}
      </div>
    );

    return (
      <div className="flex justify-between gap-3 items-center w-full">
        <Icon />
        <div style={{ textAlign: "right", flex: 1 }}>
          <Text
            strong
            style={{
              display: "block",
              lineHeight: 1.2,
              fontSize: 13,
              marginBottom: 2,
            }}
          >
            {label}
          </Text>
          <Text
            type="secondary"
            style={{ fontSize: 11, display: "block", color: "#94a3b8" }}
          >
            {desc}
          </Text>
        </div>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto" }}>
      {contextHolder}

      {/* هيدر الصفحة */}
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0, color: "#1e293b" }}>
          الإعدادات
        </Title>
        <Text style={{ color: "#94a3b8" }}>
          إدارة حسابك، الأمان، وتفاصيل الملعب
        </Text>
      </div>

      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          boxShadow: "0 4px 20px rgba(0,0,0,.04)",
          overflow: "hidden",
        }}
      >
        <Tabs
          tabPosition={tabPos}
          className="settings-tabs"
          style={{ minHeight: 500 }}
          items={[
            // ─── الملف الشخصي ───
            {
              key: "profile",
              label: (
                <TabLabel
                  icon={<UserOutlined />}
                  label="الملف الشخصي"
                  desc="المعلومات الأساسية وصورتك"
                />
              ),
              children: (
                <div style={{ padding: "10px 30px 30px" }}>
                  <Title level={4} style={{ marginBottom: 24 }}>
                    إعدادات الحساب
                  </Title>

                  {/* رفع الصورة */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 20,
                      marginBottom: 32,
                    }}
                  >
                    <div style={{ position: "relative" }}>
                      <Avatar
                        size={100}
                        icon={<UserOutlined />}
                        style={{
                          background: "#eef2ff",
                          color: "#4f7df3",
                          border: "4px solid #fff",
                          boxShadow: "0 4px 12px rgba(0,0,0,.08)",
                        }}
                      />
                      <Tooltip title="تغيير الصورة">
                        <Button
                          shape="circle"
                          icon={<CameraOutlined />}
                          size="small"
                          style={{
                            position: "absolute",
                            bottom: 4,
                            left: 4,
                            background: "#fff",
                            border: "1.5px solid #e2e8f0",
                          }}
                        />
                      </Tooltip>
                    </div>
                    <div>
                      <Text strong style={{ display: "block", fontSize: 16 }}>
                        {owner?.name || "المدير العام"}
                      </Text>
                      <Text type="secondary">
                        {owner?.courtName || "ملعب تارتان"} • {owner?.location || "العراق"}
                      </Text>
                    </div>
                  </div>

                  <Form
                    form={profileForm}
                    layout="vertical"
                    onFinish={onUpdateProfile}
                  >
                    <Row gutter={20}>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          name="name"
                          label={<Text strong>الاسم الكامل</Text>}
                        >
                          <Input
                            prefix={
                              <UserOutlined style={{ color: "#94a3b8" }} />
                            }
                            placeholder="أدخل اسمك الكامل"
                            style={{ borderRadius: 8, height: 40 }}
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          name="email"
                          label={<Text strong>البريد الإلكتروني</Text>}
                        >
                          <Input
                            prefix={
                              <MailOutlined style={{ color: "#94a3b8" }} />
                            }
                            placeholder="email@example.com"
                            style={{ borderRadius: 8, height: 40 }}
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          name="phone"
                          label={<Text strong>رقم الهاتف</Text>}
                        >
                          <Input
                            prefix={
                              <PhoneOutlined style={{ color: "#94a3b8" }} />
                            }
                            placeholder="07XXXXXXXXX"
                            style={{ borderRadius: 8, height: 40 }}
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                    <Divider />
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={loading}
                      icon={<SaveOutlined />}
                      style={{
                        height: 40,
                        borderRadius: 8,
                        background: "linear-gradient(135deg,#4f7df3,#7c5cbf)",
                        border: "none",
                        paddingInline: 24,
                      }}
                    >
                      حفظ التغييرات
                    </Button>
                  </Form>
                </div>
              ),
            },
            // ─── الأمان ───
            {
              key: "security",
              label: (
                <TabLabel
                  icon={<LockOutlined />}
                  label="الأمان"
                  desc="كلمة المرور وحماية الحساب"
                />
              ),
              children: (
                <div style={{ padding: "10px 30px 30px" }}>
                  <Title level={4} style={{ marginBottom: 24 }}>
                    تغيير كلمة المرور
                  </Title>
                  <Card
                    style={{
                      borderRadius: 12,
                      border: "1px solid #f1f5f9",
                      background: "#f8fafc",
                    }}
                  >
                    <Form form={passForm} layout="vertical" onFinish={onUpdatePassword}>
                      <Form.Item
                        name="current_password"
                        label={<Text strong>كلمة المرور الحالية</Text>}
                      >
                        <Input.Password
                          prefix={<LockOutlined style={{ color: "#94a3b8" }} />}
                          style={{ borderRadius: 8, height: 40 }}
                        />
                      </Form.Item>
                      <Row gutter={16}>
                        <Col xs={24} sm={12}>
                          <Form.Item
                            name="new_password"
                            label={<Text strong>كلمة المرور الجديدة</Text>}
                          >
                            <Input.Password
                              prefix={
                                <SafetyCertificateOutlined
                                  style={{ color: "#94a3b8" }}
                                />
                              }
                              style={{ borderRadius: 8, height: 40 }}
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                          <Form.Item
                            name="confirm_password"
                            label={<Text strong>تأكيد كلمة المرور</Text>}
                          >
                            <Input.Password
                              prefix={
                                <SafetyCertificateOutlined
                                  style={{ color: "#94a3b8" }}
                                />
                              }
                              style={{ borderRadius: 8, height: 40 }}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Button
                        type="primary"
                        htmlType="submit"
                        loading={loading}
                        style={{
                          height: 40,
                          borderRadius: 8,
                          background: "#1e293b",
                          border: "none",
                        }}
                      >
                        تحديث كلمة المرور
                      </Button>
                    </Form>
                  </Card>
                </div>
              ),
            },
            // ─── تفاصيل الملعب ───
            {
              key: "field",
              label: (
                <TabLabel
                  icon={<ShopOutlined />}
                  label="تفاصيل الملعب"
                  desc="اسم الساحة، السعر، والموقع"
                />
              ),
              children: (
                <div style={{ padding: "10px 30px 30px" }}>
                  <Title level={4} style={{ marginBottom: 24 }}>
                    إعدادات ساحة الترتان
                  </Title>
                  <Form
                    form={fieldForm}
                    layout="vertical"
                    onFinish={onUpdateField}
                  >
                    <Form.Item
                      name="fieldName"
                      label={<Text strong>اسم الملعب</Text>}
                    >
                      <Input
                        prefix={<ShopOutlined style={{ color: "#94a3b8" }} />}
                        style={{ borderRadius: 8, height: 40 }}
                      />
                    </Form.Item>
                    <Row gutter={16}>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          name="price"
                          label={<Text strong>السعر لكل ساعة (د.ع)</Text>}
                        >
                          <Input
                            prefix={
                              <DollarOutlined style={{ color: "#94a3b8" }} />
                            }
                            type="number"
                            style={{ borderRadius: 8, height: 40 }}
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Form.Item name="location" label={<Text strong>موقع الملعب</Text>}>
                          <Input
                            placeholder="بغداد - المنصور"
                            style={{ borderRadius: 8, height: 40 }}
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={loading}
                      style={{
                        height: 40,
                        borderRadius: 8,
                        background: "linear-gradient(135deg,#4f7df3,#7c5cbf)",
                        border: "none",
                      }}
                    >
                      حفظ إعدادات الملعب
                    </Button>
                  </Form>
                </div>
              ),
            },
          ]}
        />
      </div>

      <style jsx global>{`
        .settings-tabs .ant-tabs-nav {
          background: #fff;
          display: flex;
          flex-direction: column;
          border-left: 1px solid #f1f5f9;
          width: 250px;
          margin: 0 !important;
        }
        @media (max-width: 767px) {
          .settings-tabs .ant-tabs-nav {
            width: 100% !important;
            border-left: none !important;
            border-bottom: 1px solid #f1f5f9;
          }
          .settings-tabs .ant-tabs-nav-list {
            flex-direction: row !important;
            width: 100%;
            overflow-x: auto;
          }
          .settings-tabs .ant-tabs-tab {
            flex: 1;
            padding: 10px !important;
            justify-content: center;
          }
        }
        .settings-tabs .ant-tabs-tab {
          margin: 0 !important;
          padding: 12px 20px !important;
          border-radius: 0 !important;
        }
        .settings-tabs .ant-tabs-tab-active {
          background: #eef2ff !important;
        }
        .settings-tabs .ant-tabs-ink-bar {
          width: 4px !important;
          left: 0;
          right: auto !important;
          background: linear-gradient(to bottom, #4f7df3, #7c5cbf) !important;
          border-radius: 0 4px 4px 0;
        }
        @media (max-width: 767px) {
           .settings-tabs .ant-tabs-ink-bar {
            width: 100% !important;
            height: 3px !important;
            bottom: 0 !important;
            top: auto !important;
           }
        }
        .settings-tabs .ant-tabs-content-holder {
          border-left: none;
        }
      `}</style>
    </div>
  );
}
