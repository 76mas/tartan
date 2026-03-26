"use client";

import { useState, useEffect, use } from "react";
import useSWR from "swr";
import { getPublicGameDetailAction, registerPlayerAction } from "../action";
import dayjs from "dayjs";
import "dayjs/locale/ar";
import {
  ClockCircleOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  InfoCircleOutlined,
  DollarOutlined,
  TeamOutlined,
  CheckOutlined,
} from "@ant-design/icons";
import {
  Form,
  Input,
  InputNumber,
  Select,
  Radio,
  Button,
  Typography,
  Card,
  Divider,
  Row,
  Col,
  Space,
  Alert,
  Spin,
} from "antd";
import Link from "next/link";

dayjs.locale("ar");

const { Title, Text, Paragraph } = Typography;

export default function PublicGamePage({ params }) {
  const { gameid } = use(params);
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [form] = Form.useForm();

  // Fetcher for SWR
  const fetcher = (url) => fetch(url).then((res) => res.json());

  // Real-time status update using SWR (polling every 5 seconds)
  const { data: status } = useSWR(
    gameid ? `/api/game-status/${gameid}` : null,
    fetcher,
    { refreshInterval: 5000 },
  );

  useEffect(() => {
    async function fetchData() {
      const res = await getPublicGameDetailAction(gameid);
      if (res.success) {
        setGame(res.data);
      } else {
        setError(res.error);
      }
      setLoading(false);
    }
    fetchData();
  }, [gameid]);

  const onFinish = async (values) => {
    setError("");
    setSubmitting(true);

    const res = await registerPlayerAction(gameid, values);
    if (res.success) {
      setSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setError(res.error);
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8fafc",
        }}
      >
        <Spin size="large" tip="جاري التحميل..." />
      </div>
    );
  }

  if (error && !game) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8fafc",
          padding: 24,
        }}
      >
        <Card
          style={{
            maxWidth: 400,
            width: "100%",
            textAlign: "center",
            borderRadius: 16,
          }}
        >
          <InfoCircleOutlined
            style={{ fontSize: 48, color: "#ef4444", marginBottom: 16 }}
          />
          <Title level={4}>تعذر فتح الرابط</Title>
          <Text type="secondary">{error}</Text>
          <Button
            type="primary"
            style={{ marginTop: 24, width: "100%", borderRadius: 8 }}
            onClick={() => window.location.reload()}
          >
            حاول مرة أخرى
          </Button>
        </Card>
      </div>
    );
  }

  // Use real-time SWR data if available, otherwise fallback to initial game data
  const registeredSum = status
    ? status.playersCount
    : game.players?.reduce(
        (sum, p) => sum + (parseInt(p["كم شخص تحجز؟"]) || 1),
        0,
      ) || 0;

  const maxPlayers = status ? status.maxPlayers : game.maxPlayers;
  const isFull = registeredSum >= maxPlayers;
  const progressPercent = Math.min((registeredSum / maxPlayers) * 100, 100);

  if (success) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#f8fafc",
          padding: "40px 16px",
        }}
        dir="rtl"
      >
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <Card
            bordered={false}
            style={{
              textAlign: "center",
              borderRadius: 24,
              boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
            }}
          >
            <div
              style={{
                width: 80,
                height: 80,
                background: "#ecfdf5",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 24px",
              }}
            >
              <CheckOutlined style={{ fontSize: 40, color: "#10b981" }} />
            </div>
            <Title level={2} style={{ color: "#0f172a", marginBottom: 8 }}>
              تم استلام التسجيل!
            </Title>
            <Paragraph
              type="secondary"
              style={{ fontSize: 16, marginBottom: 32 }}
            >
              شكراً لك، تم حفظ معلوماتك بنجاح. نراك في الملعب!
            </Paragraph>

            <Divider />

            <div style={{ textAlign: "right" }}>
              <Space direction="vertical" size={16} style={{ width: "100%" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <CalendarOutlined
                    style={{ color: "#10b981", fontSize: 18 }}
                  />
                  <Text strong>
                    {dayjs(game.matchTime).format("dddd، DD MMMM YYYY")}
                  </Text>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <ClockCircleOutlined
                    style={{ color: "#10b981", fontSize: 18 }}
                  />
                  <Text strong>{dayjs(game.matchTime).format("h:mm a")}</Text>
                </div>
                {game.location && (
                  <Link
                    href={game.location}
                    style={{ display: "flex", alignItems: "center", gap: 12 }}
                  >
                    <EnvironmentOutlined
                      style={{ color: "#10b981", fontSize: 18 }}
                    />
                    <Text strong style={{ color: "#10b981" }}>
                      زيارة الملعب
                    </Text>
                  </Link>
                )}
              </Space>
            </div>

            <Button
              type="primary"
              size="large"
              style={{
                marginTop: 40,
                width: "100%",
                height: 50,
                borderRadius: 12,
                background: "#10b981",
              }}
              onClick={() => window.location.reload()}
            >
              العودة للبداية
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  const hasQuestions = game.questions && game.questions.length > 0;

  return (
    <div
      className="relative min-h-screen"
      style={{ paddingTop: "20px" }}
      dir="rtl"
    >
      {/* Background Underlay */}
      <div
        className="fixed inset-0 bg-[#f8fafc] -z-10"
        style={{ height: "100vh", width: "100vw" }}
      />

      <div className="py-10 px-4">
        <div style={{ maxWidth: 650, margin: "0 auto" }}>
          {/* Header Section */}
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div className="flex justify-center items-center w-full mb-[50px]">
              <img
                className="mb-11"
                src="/image/logo.jpg"
                alt="Logo"
                style={{
                  width: 70,
                  height: 70,
                  borderRadius: 10,
                  flexShrink: 0,
                  objectFit: "cover",
                  background: "#fff",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
              />
            </div>

            <div className="mt-[20px] flex flex-col gap-2">
              <Title
                level={2}
                style={{
                  margin: 0,
                  color: "#008138b5",
                }}
              >
                استمارة حجز لقاء
              </Title>
              <Text type="secondary">
                يرجى تعبئة التفاصيل أدناه للانضمام إلى المباراة
              </Text>
            </div>
          </div>

          {/* Game Info Card */}
          <Card
            bordered={false}
            style={{
              borderRadius: 24,
              boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
              marginBottom: 24,
            }}
          >
            <Title level={3} style={{ marginBottom: 12 }}>
              {game.title}
            </Title>
            {game.description && (
              <Paragraph type="secondary">{game.description}</Paragraph>
            )}

            <Divider style={{ margin: "24px 0" }} />

            <Row gutter={[12, 12]}>
              <Col xs={12} sm={6}>
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    padding: "12px 16px",
                    borderRadius: 16,
                    height: "100%",
                  }}
                >
                  <Text
                    type="secondary"
                    style={{ fontSize: 12, display: "block", marginBottom: 4 }}
                  >
                    رسوم اللاعب
                  </Text>
                  <Space align="center" size={8}>
                    <DollarOutlined
                      style={{ color: "#10b981", fontSize: 16 }}
                    />
                    <Text strong style={{ fontSize: 16 }}>
                      {game.price.toLocaleString()} د.ع
                    </Text>
                  </Space>
                </div>
              </Col>
              <Col xs={12} sm={6}>
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    padding: "12px 16px",
                    borderRadius: 16,
                    height: "100%",
                  }}
                >
                  <Text
                    type="secondary"
                    style={{ fontSize: 12, display: "block", marginBottom: 4 }}
                  >
                    وقت اللقاء
                  </Text>
                  <Space align="center" size={8}>
                    <ClockCircleOutlined
                      style={{ color: "#10b981", fontSize: 16 }}
                    />
                    <Text strong style={{ fontSize: 16 }}>
                      {dayjs(game.matchTime).format("h:mm a")}
                    </Text>
                  </Space>
                </div>
              </Col>
              <Col xs={12} sm={6}>
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    padding: "12px 16px",
                    borderRadius: 16,
                    height: "100%",
                  }}
                >
                  <Text
                    type="secondary"
                    style={{ fontSize: 12, display: "block", marginBottom: 4 }}
                  >
                    تاريخ اليوم
                  </Text>
                  <Space align="center" size={8}>
                    <CalendarOutlined
                      style={{ color: "#10b981", fontSize: 16 }}
                    />
                    <Text strong style={{ fontSize: 16 }}>
                      {dayjs(game.matchTime).format("DD/MM")}
                    </Text>
                  </Space>
                </div>
              </Col>
              <Col xs={12} sm={6}>
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    padding: "12px 16px",
                    borderRadius: 16,
                    height: "100%",
                  }}
                >
                  <Text
                    type="secondary"
                    style={{ fontSize: 12, display: "block", marginBottom: 4 }}
                  >
                    الموقع
                  </Text>
                  <Link
                    href={game.location || "#"}
                    target="_blank"
                    style={{ display: "block" }}
                  >
                    <Space align="center" size={8}>
                      <EnvironmentOutlined
                        style={{ color: "#10b981", fontSize: 16 }}
                      />
                      <Text strong style={{ fontSize: 16, color: "#10b981" }}>
                        مكان الملعب
                      </Text>
                    </Space>
                  </Link>
                </div>
              </Col>
            </Row>

            <div
              style={{
                marginTop: 24,
                padding: "16px 20px",
                background: "#f1f5f9",
                borderRadius: 16,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                <Text strong style={{ fontSize: 14 }}>
                  حالة الاشتراك المتاح
                </Text>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      background: "#10b981",
                      borderRadius: "50%",
                      animation: "pulse 1.5s infinite",
                    }}
                  />
                  <Text strong style={{ color: "#10b981" }}>
                    {registeredSum} / {maxPlayers}
                  </Text>
                </div>
              </div>
              <div
                style={{
                  height: 12,
                  width: "100%",
                  background: "#e2e8f0",
                  borderRadius: 10,
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                <div
                  className="living-bar"
                  style={{
                    height: "100%",
                    width: `${progressPercent}%`,
                    borderRadius: 10,
                    transition: "all 1s ease-in-out",
                    background:
                      progressPercent < 40
                        ? "linear-gradient(90deg, #ef4444, #f87171, #dc2626, #ef4444)"
                        : progressPercent < 80
                          ? "linear-gradient(90deg, #f59e0b, #fbbf24, #d97706, #f59e0b)"
                          : "linear-gradient(90deg, #10b981, #34d399, #059669, #10b981)",
                    backgroundSize: "200% 200%",
                  }}
                />
              </div>
            </div>
          </Card>

          {error && (
            <Alert
              message={error}
              type="error"
              showIcon
              style={{ marginBottom: 24, borderRadius: 12 }}
            />
          )}

          {/* Dynamic Form Card */}
          <Card
            bordered={false}
            style={{
              borderRadius: 24,
              boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
            }}
          >
            <div style={{ marginBottom: 32 }}>
              <Title level={4} style={{ margin: 0 }}>
                بياناتك الشخصية
              </Title>
              <Text type="secondary">هذه البيانات مرئية لصاحب الملعب فقط</Text>
            </div>

            {!hasQuestions ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <InfoCircleOutlined
                  style={{ fontSize: 32, color: "#94a3b8", marginBottom: 12 }}
                />
                <Paragraph>
                  لا توجد أسئلة لهذا اللقاء، يمكنك الحجز مباشرة
                </Paragraph>
                <Button
                  type="primary"
                  size="large"
                  onClick={() => onFinish({})}
                  loading={submitting}
                  disabled={isFull}
                  style={{
                    height: 50,
                    paddingInline: 40,
                    borderRadius: 12,
                    background: "#10b981",
                    marginTop: 16,
                  }}
                >
                  {isFull ? "نأسف، اكتمل العدد" : "حجز مكان الآن"}
                </Button>
              </div>
            ) : (
              <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                requiredMark={false}
                size="large"
              >
                <Row gutter={24}>
                  {game.questions.map((q, idx) => (
                    <Col span={24} key={idx}>
                      <Form.Item
                        name={q.label}
                        label={
                          <Space size={4}>
                            <Text strong>{q.label}</Text>
                            {!q.required && (
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                (اختياري)
                              </Text>
                            )}
                          </Space>
                        }
                        rules={[
                          {
                            required: q.required !== false,
                            message: "هذا الحقل مطلوب",
                          },
                        ]}
                      >
                        {q.type === "text" && (
                          <Input
                            placeholder="أدخل إجابتك..."
                            style={{ borderRadius: 12, height: 50 }}
                          />
                        )}
                        {q.type === "number" && (
                          <InputNumber
                            style={{
                              width: "100%",
                              borderRadius: 12,
                              height: 50,
                              display: "flex",
                              alignItems: "center",
                            }}
                            placeholder="أدخل رقماً..."
                          />
                        )}
                        {q.type === "radio" && (
                          <Radio.Group
                            style={{
                              width: "100%",
                              display: "flex",
                              flexDirection: "column",
                              gap: 12,
                            }}
                          >
                            {(q.options
                              ? q.options.split(",").map((o) => o.trim())
                              : []
                            ).map((opt, oIdx) => (
                              <Radio.Button
                                key={oIdx}
                                value={opt}
                                style={{
                                  borderRadius: 12,
                                  height: 50,
                                  width: "100%",
                                  display: "flex",
                                  alignItems: "center",
                                  border: "1px solid #e2e8f0",
                                  marginBlock: 0,
                                }}
                              >
                                {opt}
                              </Radio.Button>
                            ))}
                          </Radio.Group>
                        )}
                        {q.type === "select" && (
                          <Select
                            placeholder="اختر من القائمة..."
                            style={{
                              width: "100%",
                              borderRadius: 12,
                              height: 50,
                            }}
                            dropdownStyle={{ borderRadius: 12 }}
                            options={
                              q.options
                                ? q.options.split(",").map((o) => ({
                                    label: o.trim(),
                                    value: o.trim(),
                                  }))
                                : []
                            }
                          />
                        )}
                      </Form.Item>
                    </Col>
                  ))}
                </Row>

                <div style={{ marginTop: 24 }}>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={submitting}
                    disabled={isFull}
                    block
                    size="large"
                    style={{
                      height: 56,
                      borderRadius: 16,
                      fontSize: 18,
                      fontWeight: 700,
                      background: isFull ? "#e2e8f0" : "#10b981",
                      border: "none",
                      boxShadow: isFull
                        ? "none"
                        : "0 8px 16px rgba(16, 185, 129, 0.25)",
                    }}
                  >
                    {isFull ? "نأسف، العدد مكتمل" : "تأكيد الطلب والحجز"}
                  </Button>
                </div>
              </Form>
            )}
          </Card>

          {/* Footer */}
          <div style={{ textAlign: "center", marginTop: 40, color: "#94a3b8" }}>
            <Text type="secondary" style={{ fontSize: 13 }}>
              مدعوم بواسطة{" "}
              <Text strong style={{ color: "#64748b" }}>
                Tartan Platform
              </Text>{" "}
              © 2026
            </Text>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes pulse {
          0% {
            transform: scale(1);
            opacity: 0.8;
          }
          50% {
            transform: scale(1.2);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 0.8;
          }
        }
        @keyframes flow {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
        @keyframes barPulse {
          0% {
            opacity: 0.9;
            filter: brightness(1) scaleY(1);
          }
          50% {
            opacity: 1;
            filter: brightness(1.2) scaleY(1.05);
          }
          100% {
            opacity: 0.9;
            filter: brightness(1) scaleY(1);
          }
        }
        @keyframes shimmerFade {
          0% {
            transform: translateX(-150%) skewX(-20deg);
            opacity: 0;
          }
          50% {
            opacity: 0.6;
          }
          100% {
            transform: translateX(150%) skewX(-20deg);
            opacity: 0;
          }
        }
        .living-bar {
          animation:
            flow 3s linear infinite,
            barPulse 2s ease-in-out infinite !important;
          position: relative !important;
          overflow: hidden !important;
        }
        .living-bar::after {
          content: "" !important;
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          width: 40% !important;
          height: 100% !important;
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.5) 50%,
            rgba(255, 255, 255, 0) 100%
          ) !important;
          animation: shimmerFade 2s infinite !important;
          z-index: 10 !important;
        }
        .ant-form-item-label {
          padding-bottom: 12px !important;
        }
        .ant-radio-button-wrapper-checked:not(
          .ant-radio-button-wrapper-disabled
        ) {
          background-color: #ecfdf5 !important;
          border-color: #10b981 !important;
          color: #059669 !important;
          z-index: 1;
        }
        .ant-radio-button-wrapper:first-child {
          border-inline-start: 1px solid #e2e8f0 !important;
          border-radius: 12px !important;
        }
        .ant-radio-button-wrapper {
          border-radius: 12px !important;
          border-inline-start: 1px solid #e2e8f0 !important;
        }
        .ant-radio-button-wrapper:not(:first-child)::before {
          display: none !important;
        }
        .ant-btn-primary:hover {
          background-color: #059669 !important;
        }
        .ant-select-selector {
          border-radius: 12px !important;
          display: flex !important;
          align-items: center !important;
        }
      `}</style>
    </div>
  );
}
