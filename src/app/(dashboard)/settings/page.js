"use client";
import { useState } from "react";
import {
  Typography,
  Form,
  Input,
  Button,
  Tabs,
  Card,
  Avatar,
  Switch,
  Divider,
  Row,
  Col,
  message,
  Tooltip,
} from "antd";
import {
  UserOutlined,
  LockOutlined,
  BellOutlined,
  GlobalOutlined,
  SafetyCertificateOutlined,
  CameraOutlined,
  PhoneOutlined,
  MailOutlined,
  SaveOutlined,
  ShopOutlined,
  ClockCircleOutlined,
  DollarOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

export default function SettingsPage() {
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [loading, setLoading] = useState(false);

  const onFinish = (values) => {
    setLoading(true);
    // محاكاة حفظ البيانات
    setTimeout(() => {
      setLoading(false);
      messageApi.success("تم حفظ الإعدادات بنجاح ✓");
    }, 1200);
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
          tabPosition="right"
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
                        المدير العام
                      </Text>
                      <Text type="secondary">
                        المسؤول الرئيسي • بغداد، العراق
                      </Text>
                    </div>
                  </div>

                  <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    initialValues={{
                      name: "أحمد علي",
                      email: "admin@tartan.com",
                      phone: "07701234567",
                    }}
                  >
                    <Row gutter={20}>
                      <Col span={12}>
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
                      <Col span={12}>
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
                      <Col span={12}>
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
                    <Form layout="vertical" onFinish={onFinish}>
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
                        <Col span={12}>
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
                        <Col span={12}>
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
                  desc="اسم الساحة، السعر، والمواعيد"
                />
              ),
              children: (
                <div style={{ padding: "10px 30px 30px" }}>
                  <Title level={4} style={{ marginBottom: 24 }}>
                    إعدادات ساحة الترتان
                  </Title>
                  <Form
                    layout="vertical"
                    onFinish={onFinish}
                    initialValues={{
                      fieldName: "ملعب الترتان الدولي",
                      price: 25000,
                      start: "08:00",
                      end: "00:00",
                    }}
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
                      <Col span={12}>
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
                      <Col span={12}>
                        <Form.Item label={<Text strong>موقع الملعب</Text>}>
                          <Input
                            placeholder="بغداد - المنصور"
                            style={{ borderRadius: 8, height: 40 }}
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                    <Row gutter={16}>
                      <Col span={12}>
                        <Form.Item
                          name="start"
                          label={<Text strong>وقت الافتتاح</Text>}
                        >
                          <Input
                            prefix={
                              <ClockCircleOutlined
                                style={{ color: "#94a3b8" }}
                              />
                            }
                            style={{ borderRadius: 8, height: 40 }}
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item
                          name="end"
                          label={<Text strong>وقت الإغلاق</Text>}
                        >
                          <Input
                            prefix={
                              <ClockCircleOutlined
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
            // ─── التفضيلات والتنبيهات ───
            // {
            //   key: "notif",
            //   label: (
            //     <TabLabel
            //       icon={<BellOutlined />}
            //       label="التفضيلات"
            //       desc="الإشعارات والمظهر واللغة"
            //     />
            //   ),
            //   children: (
            //     <div style={{ padding: "10px 30px 30px" }}>
            //       <Title level={4} style={{ marginBottom: 24 }}>
            //         تفضيلات النظام
            //       </Title>
            //       <div
            //         style={{
            //           display: "flex",
            //           flexDirection: "column",
            //           gap: 20,
            //         }}
            //       >
            //         {[
            //           {
            //             icon: <BellOutlined />,
            //             title: "إشعارات الحجز الجديد",
            //             desc: "تلقي تنبيه عند قيام أي مستخدم بحجز جديد",
            //             default: true,
            //           },
            //           {
            //             icon: <MailOutlined />,
            //             title: "تقارير البريد اليومية",
            //             desc: "إرسال ملخص مبيعات اليوم على بريدك الشخصي",
            //             default: false,
            //           },
            //           {
            //             icon: <GlobalOutlined />,
            //             title: "اللغة العربية",
            //             desc: "استخدام الواجهة باللغة العربية الافتراضية",
            //             default: true,
            //           },
            //         ].map((item, i) => (
            //           <div
            //             key={i}
            //             style={{
            //               display: "flex",
            //               alignItems: "center",
            //               justifyContent: "space-between",
            //               padding: "16px 20px",
            //               background: "#f8fafc",
            //               borderRadius: 12,
            //               border: "1px solid #f1f5f9",
            //             }}
            //           >
            //             <div
            //               style={{
            //                 display: "flex",
            //                 alignItems: "center",
            //                 gap: 16,
            //               }}
            //             >
            //               <div
            //                 style={{
            //                   width: 40,
            //                   height: 40,
            //                   borderRadius: 10,
            //                   background: "#fff",
            //                   display: "flex",
            //                   alignItems: "center",
            //                   justifyContent: "center",
            //                   color: "#4f7df3",
            //                   border: "1px solid #e2e8f0",
            //                 }}
            //               >
            //                 {item.icon}
            //               </div>
            //               <div>
            //                 <Text strong style={{ display: "block" }}>
            //                   {item.title}
            //                 </Text>
            //                 <Text type="secondary" style={{ fontSize: 12 }}>
            //                   {item.desc}
            //                 </Text>
            //               </div>
            //             </div>
            //             <Switch defaultChecked={item.default} />
            //           </div>
            //         ))}
            //       </div>
            //     </div>
            //   ),
            // },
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
        .settings-tabs .ant-tabs-content-holder {
          border-left: none;
        }
      `}</style>
    </div>
  );
}
