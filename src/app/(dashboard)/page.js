"use client";

import {
  Card,
  Statistic,
  Table,
  Tag,
  Typography,
  Row,
  Col,
  Avatar,
} from "antd";
import {
  TeamOutlined,
  CalendarOutlined,
  TrophyOutlined,
  DollarOutlined,
  ArrowUpOutlined,
  PhoneOutlined,
} from "@ant-design/icons";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { dashboardData, recentBookings } from "@/lib/fakedata";
import dayjs from "dayjs";

const { Title, Text } = Typography;

// ── بطاقات الإحصائيات ──────────────────────────────────────────
const statsCards = [
  {
    title: "إجمالي الفرق",
    value: dashboardData.status.teamNumber,
    icon: <TeamOutlined />,
    color: "#4f7df3",
    bg: "#eef2ff",
    suffix: "فريق",
  },
  {
    title: "حجوزات اليوم",
    value: dashboardData.status.bookingNumber,
    icon: <CalendarOutlined />,
    color: "#10b981",
    bg: "#ecfdf5",
    suffix: "حجز",
  },
  {
    title: "مصروفات الشهر",
    value: dashboardData.status.expenses,
    icon: <TrophyOutlined />,
    color: "#f59e0b",
    bg: "#fffbeb",
    isText: true,
  },
  {
    title: "إيرادات الشهر",
    value: dashboardData.status.monyperMonth,
    icon: <DollarOutlined />,
    color: "#8b5cf6",
    bg: "#f5f3ff",
    isText: true,
  },
];

// ── أعمدة جدول الحجوزات ────────────────────────────────────────
const columns = [
  {
    title: "المباراة",
    key: "teams",
    render: (_, record) => (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Avatar
          size={28}
          style={{
            background: "linear-gradient(135deg, #4f7df3, #7c5cbf)",
            flexShrink: 0,
            fontSize: 12,
          }}
        >
          {record.team1?.[0]}
        </Avatar>
        <Text strong style={{ fontSize: 13 }}>
          {record.team1}
        </Text>
        <Text style={{ color: "#94a3b8", fontSize: 11, fontWeight: 700 }}>
          ضد
        </Text>
        <Text strong style={{ fontSize: 13 }}>
          {record.team2}
        </Text>
        <Avatar
          size={28}
          style={{
            background: "linear-gradient(135deg, #7c5cbf, #4f7df3)",
            flexShrink: 0,
            fontSize: 12,
          }}
        >
          {record.team2?.[0]}
        </Avatar>
      </div>
    ),
  },
  {
    title: "رقم الهاتف",
    dataIndex: "phone",
    key: "phone",
    responsive: ["md"],
    render: (phone) => (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          color: "#64748b",
        }}
      >
        <PhoneOutlined />
        <span>{phone}</span>
      </div>
    ),
  },
  {
    title: "وقت البدء",
    dataIndex: "startTime",
    key: "startTime",
    responsive: ["sm"],
    render: (t) => (
      <Text style={{ color: "#64748b", fontSize: 13 }}>
        {dayjs(t).format("HH:mm")}
      </Text>
    ),
  },
  {
    title: "وقت الانتهاء",
    dataIndex: "endTime",
    key: "endTime",
    responsive: ["sm"],
    render: (t) => (
      <Text style={{ color: "#64748b", fontSize: 13 }}>
        {dayjs(t).format("HH:mm")}
      </Text>
    ),
  },
  {
    title: "السعر الكلي",
    dataIndex: "totalPrice",
    key: "totalPrice",
    render: (price) => (
      <Text strong style={{ color: "#10b981" }}>
        {price.toLocaleString("ar-IQ")} د.ع
      </Text>
    ),
  },
  {
    title: "الحالة",
    dataIndex: "status",
    key: "status",
    render: (status) => {
      const map = {
        confirmed: { label: "مؤكد", color: "green" },
        cancelled: { label: "ملغي", color: "red" },
        completed: { label: "منتهي", color: "blue" },
      };
      const s = map[status] ?? { label: status, color: "default" };
      return <Tag color={s.color}>{s.label}</Tag>;
    },
  },
];

// ── Custom Tooltip للرسم البياني ───────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (active && payload?.length) {
    return (
      <div
        style={{
          background: "#fff",
          border: "1px solid #e8eaf0",
          borderRadius: 10,
          padding: "10px 16px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.10)",
        }}
      >
        <Text strong style={{ display: "block", marginBottom: 4 }}>
          {label}
        </Text>
        <Text style={{ color: "#4f7df3" }}>
          {payload[0].value.toLocaleString("ar-IQ")} د.ع
        </Text>
      </div>
    );
  }
  return null;
}

export default function DashboardPage() {
  return (
    <div style={{ fontFamily: "var(--font-noto-kufi), sans-serif" }}>
      {/* ─── العنوان ─── */}
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0, color: "#1e293b" }}>
          لوحة التحكم
        </Title>
        <Text style={{ color: "#94a3b8", fontSize: 13 }}>
          مرحباً، هذا ملخص نشاط الملعب اليوم
        </Text>
      </div>

      {/* ─── بطاقات الإحصائيات ─── */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {statsCards.map((card, i) => (
          <Col xs={24} sm={12} lg={6} key={i} className="text-right h-full">
            <Card
              bordered={false}
              style={{
                borderRadius: 14,
                boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                overflow: "hidden",
                height: "100%",
              }}
              styles={{ body: { padding: "20px 24px" } }}
              className="h-full"
            >
              <div
                style={{
                  display: "flex",
                  height: "100%",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <Text
                    style={{
                      color: "#94a3b8",
                      fontSize: 13,
                      display: "block",
                      marginBottom: 8,
                    }}
                  >
                    {card.title}
                  </Text>
                  {card.isText ? (
                    <Text strong style={{ fontSize: 22, color: "#1e293b" }}>
                      {card.value}
                    </Text>
                  ) : (
                    <Statistic
                      value={card.value}
                      suffix={
                        <span
                          style={{
                            fontSize: 13,
                            color: "#94a3b8",
                            marginRight: 4,
                          }}
                        >
                          {card.suffix}
                        </span>
                      }
                      valueStyle={{
                        fontSize: 26,
                        fontWeight: 700,
                        color: "#1e293b",
                        lineHeight: 1,
                      }}
                    />
                  )}
                  <div
                    style={{
                      marginTop: 8,
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <ArrowUpOutlined
                      style={{ color: "#10b981", fontSize: 11 }}
                    />
                    <Text style={{ color: "#10b981", fontSize: 12 }}>
                      +12% من الأسبوع الماضي
                    </Text>
                  </div>
                </div>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 14,
                    background: card.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    color: card.color,
                    flexShrink: 0,
                  }}
                >
                  {card.icon}
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* ─── الرسم البياني + جدول الحجوزات ─── */}
      <Row gutter={[16, 16]}>
        {/* الرسم البياني */}
        <Col xs={24} lg={10}>
          <Card
            bordered={false}
            title={
              <span style={{ fontWeight: 700, color: "#1e293b" }}>
                نشاط الأسبوع
              </span>
            }
            style={{
              borderRadius: 14,
              boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
              height: "100%",
            }}
          >
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={dashboardData.weekActivity}
                margin={{ top: 4, right: 4, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f1f5f9"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "#f1f5f9" }}
                />
                <Bar
                  dataKey="mony"
                  fill="url(#barGrad)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={38}
                />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f7df3" />
                    <stop offset="100%" stopColor="#7c5cbf" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        {/* جدول الحجوزات الأخيرة */}
        <Col xs={24} lg={14}>
          <Card
            bordered={false}
            title={
              <span style={{ fontWeight: 700, color: "#1e293b" }}>
                آخر الحجوزات
              </span>
            }
            style={{
              borderRadius: 14,
              boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
            }}
          >
            <Table
              dataSource={recentBookings}
              columns={columns}
              rowKey="id"
              pagination={false}
              size="small"
              scroll={{ x: true }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
