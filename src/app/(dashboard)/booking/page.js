"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Typography,
  Button,
  Modal,
  Form,
  Input,
  Select,
  TimePicker,
  DatePicker,
  InputNumber,
  Tag,
  Tooltip,
  Popconfirm,
  message,
  Row,
  Col,
  Avatar,
  Divider,
  Empty,
  Card,
} from "antd";
import {
  PlusOutlined,
  LeftOutlined,
  RightOutlined,
  EditOutlined,
  DeleteOutlined,
  PhoneOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  CalendarOutlined,
  CheckOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import "dayjs/locale/ar";
import {
  getBookingsAction,
  getTeamsForBookingAction,
  createBookingAction,
  updateBookingAction,
  updateBookingStatusAction,
  deleteBookingAction,
} from "./action";

dayjs.locale("ar");

const { Title, Text } = Typography;

// ── الثوابت ───────────────────────────────────────────────────
const HOUR_START = 8;
const HOUR_END = 24;
const HOURS = Array.from(
  { length: HOUR_END - HOUR_START },
  (_, i) => i + HOUR_START,
);

const STATUS_MAP = {
  confirmed: {
    label: "مؤكد",
    color: "#4f7df3",
    bg: "#eef2ff",
    border: "#c7d9ff",
  },
  completed: {
    label: "منتهي",
    color: "#10b981",
    bg: "#ecfdf5",
    border: "#a7f3d0",
  },
  cancelled: {
    label: "ملغي",
    color: "#ef4444",
    bg: "#fff1f0",
    border: "#fecaca",
  },
};

// الاسم المختصر للعرض "فريق1 ضد فريق2" أو أحرف أولى على الـ Timeline
function matchLabel(b) {
  return `${b.team1} ضد ${b.team2 || "فريق خارجي"}`;
}
function matchShort(b) {
  return `${b.team1?.[0] ?? "؟"}/${b.team2?.[0] ?? "؟"}`;
}
function fmtTime(iso) {
  return dayjs(iso).format("h:mm a");
}
function toHourFrac(iso) {
  const d = dayjs(iso);
  return d.hour() + d.minute() / 60;
}

// ── شريط Timeline ─────────────────────────────────────────────
function BookingSlot({ booking, isSelected, onClick }) {
  const startFrac = toHourFrac(booking.startTime);
  const endFrac = toHourFrac(booking.endTime);
  const left = ((startFrac - HOUR_START) / (HOUR_END - HOUR_START)) * 100;
  const width = ((endFrac - startFrac) / (HOUR_END - HOUR_START)) * 100;
  const s = STATUS_MAP[booking.status] ?? STATUS_MAP.confirmed;
  const narrow = endFrac - startFrac < 0.6;

  return (
    <Tooltip
      title={
        <div style={{ direction: "rtl", minWidth: 160 }}>
          <Text
            strong
            style={{ color: "#fff", display: "block", marginBottom: 2 }}
          >
            {matchLabel(booking)}
          </Text>
          <Text style={{ color: "rgba(255,255,255,.8)", fontSize: 12 }}>
            {fmtTime(booking.startTime)} – {fmtTime(booking.endTime)}
          </Text>
          <br />
          <Text style={{ color: "rgba(255,255,255,.8)", fontSize: 12 }}>
            {booking.totalPrice.toLocaleString("ar-IQ")} د.ع
          </Text>
        </div>
      }
      placement="top"
    >
      <div
        onClick={() => onClick(booking)}
        className="bslot"
        style={{
          position: "absolute",
          right: `${left}%`,
          width: `${width}%`,
          top: 6,
          bottom: 6,
          background: s.bg,
          border: `1.5px solid ${isSelected ? s.color : s.border}`,
          borderRadius: 8,
          cursor: "pointer",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          paddingInline: narrow ? 4 : 10,
          transition: "all .15s",
          boxShadow: isSelected ? `0 0 0 2px ${s.color}40` : "none",
          zIndex: isSelected ? 10 : 1,
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: 4,
            background: s.color,
            borderRadius: "0 8px 8px 0",
          }}
        />
        <Text
          style={{
            fontSize: narrow ? 10 : 12,
            color: s.color,
            fontWeight: 700,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            paddingInlineEnd: 6,
          }}
        >
          {narrow ? matchShort(booking) : matchLabel(booking)}
        </Text>
      </div>
    </Tooltip>
  );
}

// ── الصفحة ────────────────────────────────────────────────────
export default function BookingPage() {
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [bookings, setBookings] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [detailBooking, setDetailBooking] = useState(null);
  const [form] = Form.useForm();
  const [messageApi, ctx] = message.useMessage();
  const [now, setNow] = useState(dayjs());

  // جلب البيانات عند التحميل
  useEffect(() => {
    fetchBookings();
    fetchTeams();
    const timer = setInterval(() => setNow(dayjs()), 60000);
    return () => clearInterval(timer);
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    const res = await getBookingsAction();
    if (res.success) setBookings(res.data);
    setLoading(false);
  };

  const fetchTeams = async () => {
    const res = await getTeamsForBookingAction();
    if (res.success) setTeams(res.data);
  };

  // حجوزات اليوم المختار
  const dayBookings = useMemo(() => {
    const ds = selectedDate.format("YYYY-MM-DD");
    return bookings
      .filter((b) => dayjs(b.startTime).format("YYYY-MM-DD") === ds)
      .sort(
        (a, b) => dayjs(a.startTime).valueOf() - dayjs(b.startTime).valueOf(),
      );
  }, [bookings, selectedDate]);

  // إحصائيات
  const stats = useMemo(() => {
    const active = dayBookings.filter((b) => b.status !== "cancelled");
    return {
      total: dayBookings.length,
      revenue: active.reduce((s, b) => s + b.totalPrice, 0),
      confirmed: dayBookings.filter((b) => b.status === "confirmed").length,
      completed: dayBookings.filter((b) => b.status === "completed").length,
      cancelled: dayBookings.filter((b) => b.status === "cancelled").length,
    };
  }, [dayBookings]);

  const isToday = selectedDate.isSame(dayjs(), "day");
  const teamOptions = useMemo(() => {
    const basic = teams.map((t) => ({ value: t.name, label: t.name }));
    return [...basic, { value: "فريق خارجي", label: "فريق خارجي" }];
  }, [teams]);

  // ── فتح Modal الإضافة ──
  function handleAdd() {
    setEditingBooking(null);
    form.resetFields();
    form.setFieldsValue({
      bookingDate: selectedDate,
      startTime: dayjs().hour(17).minute(0), // مثال وقت مناسب
      endTime: dayjs().hour(18).minute(0),
      status: "confirmed",
      totalPrice: 25000,
    });
    setIsModalOpen(true);
  }

  // ── فتح Modal التعديل ──
  function handleEdit(b) {
    setDetailBooking(null);
    setEditingBooking(b);
    form.setFieldsValue({
      team1: b.team1,
      team2: b.team2,
      phone: b.phone,
      bookingDate: dayjs(b.startTime),
      startTime: dayjs(b.startTime),
      endTime: dayjs(b.endTime),
      totalPrice: b.totalPrice,
      status: b.status,
      note: b.note,
    });
    setIsModalOpen(true);
  }

  // ── الحفظ ──
  async function handleSave() {
    try {
      const values = await form.validateFields();
      if (values.team1 === values.team2 && values.team1 !== "فريق خارجي") {
        messageApi.error("يجب أن يكون الفريقان مختلفَين");
        return;
      }

      setSaveLoading(true);
      const date = values.bookingDate;
      const start = values.startTime
        .year(date.year())
        .month(date.month())
        .date(date.date());
      const end = values.endTime
        .year(date.year())
        .month(date.month())
        .date(date.date());

      if (!end.isAfter(start)) {
        messageApi.error("وقت الانتهاء يجب أن يكون بعد وقت البدء");
        setSaveLoading(false);
        return;
      }

      const payload = {
        ...values,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      };

      let res;
      if (editingBooking) {
        res = await updateBookingAction(editingBooking.id, payload);
      } else {
        res = await createBookingAction(payload);
      }

      if (res.success) {
        messageApi.success(
          editingBooking ? "تم التعديل ✓" : "تم الحجز بنجاح ✓",
        );
        setIsModalOpen(false);
        fetchBookings();
      } else {
        messageApi.error(res.error);
      }
    } catch (err) {
      console.log("Validation failed", err);
    } finally {
      setSaveLoading(false);
    }
  }

  async function handleDelete(id) {
    const res = await deleteBookingAction(id);
    if (res.success) {
      setBookings((prev) => prev.filter((b) => b.id !== id));
      setDetailBooking(null);
      messageApi.success("تم حذف الحجز");
    } else {
      messageApi.error(res.error);
    }
  }

  async function handleStatusChange(id, status) {
    const res = await updateBookingStatusAction(id, status);
    if (res.success) {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status } : b)),
      );
      setDetailBooking((prev) => (prev ? { ...prev, status } : prev));
      messageApi.success("تم تحديث الحالة");
    } else {
      messageApi.error(res.error);
    }
  }

  const watchTeam1 = Form.useWatch("team1", form);

  return (
    <>
      {ctx}
      <style>{`.bslot:hover{filter:brightness(.94);transform:scaleY(1.06);z-index:20;}`}</style>

      {/* ─── الهيدر ─── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 24,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <Title level={4} style={{ margin: 0, color: "#1e293b" }}>
            الحجوزات
          </Title>
          <Text style={{ color: "#94a3b8", fontSize: 13 }}>
            جدول حجوزات الملعب اليومية
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          style={{
            borderRadius: 10,
            background: "linear-gradient(135deg,#4f7df3,#7c5cbf)",
            border: "none",
            height: 40,
            paddingInline: 20,
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(79,125,243,.3)",
          }}
        >
          حجز جديد
        </Button>
      </div>

      {/* ─── إحصائيات ─── */}
      <div
        style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}
      >
        {[
          {
            label: "إجمالي الحجوزات",
            value: stats.total,
            suffix: "حجز",
            color: "#4f7df3",
            bg: "#eef2ff",
            icon: <CalendarOutlined />,
          },
          {
            label: "الإيرادات",
            value: stats.revenue.toLocaleString("ar-IQ"),
            suffix: "د.ع",
            color: "#10b981",
            bg: "#ecfdf5",
            icon: <DollarOutlined />,
          },
          {
            label: "مؤكدة",
            value: stats.confirmed,
            suffix: "حجز",
            color: "#4f7df3",
            bg: "#eef2ff",
            icon: <CheckOutlined />,
          },
          {
            label: "ملغية",
            value: stats.cancelled,
            suffix: "حجز",
            color: "#ef4444",
            bg: "#fff1f0",
            icon: <SwapOutlined />,
          },
        ].map((s, i) => (
          <div
            key={i}
            style={{
              flex: "1 1 180px",
              background: "#fff",
              borderRadius: 16,
              padding: "16px 20px",
              display: "flex",
              alignItems: "center",
              gap: 14,
              boxShadow: "0 4px 12px rgba(0,0,0,.03)",
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: s.bg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: s.color,
                fontSize: 20,
                flexShrink: 0,
              }}
            >
              {s.icon}
            </div>
            <div style={{ minWidth: 0 }}>
              <Text
                style={{
                  color: "#94a3b8",
                  fontSize: 12,
                  display: "block",
                  whiteSpace: "nowrap",
                }}
              >
                {s.label}
              </Text>
              <Text
                strong
                style={{
                  fontSize: 20,
                  color: "#1e293b",
                  lineHeight: 1.2,
                  display: "block",
                }}
              >
                {s.value}
                <span
                  style={{
                    fontSize: 12,
                    color: "#94a3b8",
                    fontWeight: 400,
                    marginRight: 4,
                  }}
                >
                  {s.suffix}
                </span>
              </Text>
            </div>
          </div>
        ))}
      </div>

      {/* ─── منتقي التاريخ ─── */}
      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: "16px 24px",
          marginBottom: 24,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 4px 12px rgba(0,0,0,.04)",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Button
            type="text"
            icon={<RightOutlined />}
            onClick={() => setSelectedDate((d) => d.subtract(1, "day"))}
            style={{ borderRadius: 10, height: 40, width: 40 }}
          />
          <div style={{ textAlign: "center", minWidth: 140 }}>
            <Text strong style={{ fontSize: 18, color: "#1e293b" }}>
              {selectedDate.format("dddd")}
            </Text>
            <Text style={{ display: "block", color: "#64748b", fontSize: 13 }}>
              {selectedDate.format("DD / MM / YYYY")}
            </Text>
          </div>
          <Button
            type="text"
            icon={<LeftOutlined />}
            onClick={() => setSelectedDate((d) => d.add(1, "day"))}
            style={{ borderRadius: 10, height: 40, width: 40 }}
          />
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {!isToday && (
            <Button
              size="small"
              style={{ borderRadius: 20, fontSize: 11 }}
              onClick={() => setSelectedDate(dayjs())}
            >
              العودة لليوم
            </Button>
          )}
          <DatePicker
            value={selectedDate}
            onChange={(d) => d && setSelectedDate(d)}
            format="DD/MM/YYYY"
            allowClear={false}
            style={{ borderRadius: 10, width: 160, height: 40 }}
            placeholder="اختر تاريخاً"
          />
        </div>
      </div>

      <Row gutter={[20, 20]}>
        {/* ─── Timeline + القائمة ─── */}
        <Col xs={24} lg={16}>
          <Card
            bordered={false}
            loading={loading}
            style={{
              borderRadius: 16,
              boxShadow: "0 4px 12px rgba(0,0,0,.04)",
              overflow: "hidden",
            }}
            bodyStyle={{ padding: 0 }}
          >
            <div style={{ padding: "16px 24px" }}>
              <Text
                strong
                style={{ display: "block", color: "#1e293b", fontSize: 15 }}
              >
                <ClockCircleOutlined
                  style={{ marginLeft: 8, color: "#4f7df3" }}
                />
                جدول المواعيد
              </Text>
            </div>

            <div
              style={{
                overflowX: "auto",
                borderTop: "1px solid #f1f5f9",
                padding: "16px 0",
              }}
            >
              <div style={{ minWidth: 700, padding: "0 24px" }}>
                {/* رأس الساعات */}
                <div style={{ display: "flex", marginBottom: 8 }}>
                  {HOURS.map((h) => (
                    <div key={h} style={{ flex: 1, textAlign: "center" }}>
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#94a3b8",
                          fontWeight: 500,
                        }}
                      >
                        {h < 12 ? `${h}ص` : h === 12 ? "12م" : `${h - 12}م`}
                      </Text>
                    </div>
                  ))}
                </div>

                {/* شريط الـ Timeline */}
                <div style={{ position: "relative", height: 64 }}>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      borderRadius: 12,
                      overflow: "hidden",
                      background: "#f8fafc",
                      border: "1px solid #f1f5f9",
                    }}
                  >
                    {HOURS.map((h, i) => (
                      <div
                        key={h}
                        style={{
                          flex: 1,
                          borderRight:
                            i < HOURS.length - 1
                              ? "1px dashed #e2e8f0"
                              : "none",
                          background:
                            isToday && h < now.hour()
                              ? "#f1f5f9"
                              : "transparent",
                        }}
                      />
                    ))}
                  </div>

                  {/* خط الوقت الحالي */}
                  {isToday &&
                    (() => {
                      const frac = now.hour() + now.minute() / 60;
                      if (frac < HOUR_START || frac > HOUR_END) return null;
                      const pos =
                        ((frac - HOUR_START) / (HOUR_END - HOUR_START)) * 100;
                      return (
                        <div
                          style={{
                            position: "absolute",
                            right: `${pos}%`,
                            top: -4,
                            bottom: -4,
                            width: 2,
                            background: "#ef4444",
                            zIndex: 15,
                          }}
                        >
                          <div
                            style={{
                              position: "absolute",
                              top: -4,
                              right: -5,
                              width: 12,
                              height: 12,
                              borderRadius: "50%",
                              background: "#ef4444",
                              border: "2px solid #fff",
                              boxShadow: "0 0 8px rgba(239,68,68,.4)",
                            }}
                          />
                        </div>
                      );
                    })()}

                  {dayBookings.map((b) => (
                    <BookingSlot
                      key={b.id}
                      booking={b}
                      isSelected={detailBooking?.id === b.id}
                      onClick={setDetailBooking}
                    />
                  ))}
                </div>
              </div>
            </div>

            <Divider style={{ margin: 0 }} />

            {/* قائمة الحجوزات */}
            <div style={{ padding: 24 }}>
              {dayBookings.length === 0 ? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={
                    <Text style={{ color: "#94a3b8" }}>
                      لا توجد حجوزات مسجلة
                    </Text>
                  }
                  style={{ padding: "20px 0" }}
                >
                  <Button
                    type="primary"
                    ghost
                    icon={<PlusOutlined />}
                    onClick={handleAdd}
                    style={{ borderRadius: 10 }}
                  >
                    أضف حجزاً
                  </Button>
                </Empty>
              ) : (
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 10 }}
                >
                  {dayBookings.map((b, i) => {
                    const s = STATUS_MAP[b.status] ?? STATUS_MAP.confirmed;
                    const isActive = detailBooking?.id === b.id;
                    return (
                      <div
                        key={b.id}
                        onClick={() => setDetailBooking(isActive ? null : b)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: "14px 18px",
                          borderRadius: 14,
                          background: isActive ? s.bg : "#fcfdfe",
                          border: `1.5px solid ${isActive ? s.color : "#f1f5f9"}`,
                          cursor: "pointer",
                          transition: "all .2s",
                          flexWrap: "wrap",
                          boxShadow: isActive
                            ? "0 4px 12px rgba(0,0,0,.05)"
                            : "none",
                        }}
                      >
                        <Text
                          style={{
                            color: "#94a3b8",
                            fontSize: 13,
                            fontWeight: 700,
                            minWidth: 20,
                          }}
                        >
                          {i + 1}
                        </Text>

                        {/* الفريقان */}
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            flex: 1,
                            minWidth: 240,
                          }}
                        >
                          <Avatar
                            size={34}
                            style={{
                              background: s.color,
                              fontWeight: 700,
                              fontSize: 14,
                            }}
                          >
                            {b.team1?.[0]}
                          </Avatar>
                          <Text
                            strong
                            style={{ fontSize: 14, color: "#1e293b" }}
                          >
                            {b.team1}
                          </Text>
                          <div
                            style={{
                              padding: "2px 8px",
                              background: "#f1f5f9",
                              borderRadius: 10,
                              fontSize: 11,
                              color: "#94a3b8",
                              fontWeight: 800,
                            }}
                          >
                            VS
                          </div>
                          <Text
                            strong
                            style={{ fontSize: 14, color: "#1e293b" }}
                          >
                            {b.team2 || "فريق خارجي"}
                          </Text>
                          <Avatar
                            size={34}
                            style={{
                              background: "#7c5cbf",
                              fontWeight: 700,
                              fontSize: 14,
                            }}
                          >
                            {b.team2?.[0] || "?"}
                          </Avatar>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            gap: 16,
                            alignItems: "center",
                          }}
                        >
                          <Text style={{ color: "#64748b", fontSize: 13 }}>
                            <ClockCircleOutlined style={{ marginLeft: 6 }} />
                            {fmtTime(b.startTime)} – {fmtTime(b.endTime)}
                          </Text>
                          <Text
                            strong
                            style={{ color: "#10b981", fontSize: 14 }}
                          >
                            {b.totalPrice.toLocaleString("ar-IQ")} د.ع
                          </Text>
                          <Tag
                            style={{
                              background: s.bg,
                              color: s.color,
                              border: `1px solid ${s.border}`,
                              borderRadius: 20,
                              fontSize: 12,
                              margin: 0,
                            }}
                          >
                            {s.label}
                          </Tag>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </Card>
        </Col>

        {/* ─── بانل التفاصيل ─── */}
        <Col xs={24} lg={8}>
          <div style={{ position: "sticky", top: 20 }}>
            {detailBooking ? (
              (() => {
                const s =
                  STATUS_MAP[detailBooking.status] ?? STATUS_MAP.confirmed;
                return (
                  <div
                    style={{
                      background: "#fff",
                      borderRadius: 18,
                      padding: 24,
                      boxShadow: "0 6px 20px rgba(0,0,0,.06)",
                      border: "1px solid #f1f5f9",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 12,
                        marginBottom: 20,
                      }}
                    >
                      <div style={{ textAlign: "center" }}>
                        <Avatar
                          size={54}
                          style={{
                            background: "#4f7df3",
                            fontSize: 24,
                            fontWeight: 700,
                            marginBottom: 6,
                          }}
                        >
                          {detailBooking.team1?.[0]}
                        </Avatar>
                        <Text strong style={{ display: "block", fontSize: 14 }}>
                          {detailBooking.team1}
                        </Text>
                      </div>
                      <div
                        style={{
                          border: "1px solid #f1f5f9",
                          height: 40,
                          width: 40,
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "#f8fafc",
                          color: "#94a3b8",
                          fontWeight: 800,
                          fontSize: 12,
                        }}
                      >
                        ضد
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <Avatar
                          size={54}
                          style={{
                            background: "#7c5cbf",
                            fontSize: 24,
                            fontWeight: 700,
                            marginBottom: 6,
                          }}
                        >
                          {detailBooking.team2?.[0] || "?"}
                        </Avatar>
                        <Text strong style={{ display: "block", fontSize: 14 }}>
                          {detailBooking.team2 || "فريق خارجي"}
                        </Text>
                      </div>
                    </div>

                    <Divider style={{ margin: "16px 0" }} />

                    {[
                      {
                        icon: <CalendarOutlined />,
                        label: "تاريخ الحجز",
                        value: dayjs(detailBooking.startTime).format(
                          "dddd، DD MMMM YYYY",
                        ),
                      },
                      {
                        icon: <ClockCircleOutlined />,
                        label: "الوقت",
                        value: `${fmtTime(detailBooking.startTime)} – ${fmtTime(detailBooking.endTime)}`,
                      },
                      {
                        icon: <PhoneOutlined />,
                        label: "رقم التواصل",
                        value: detailBooking.phone || "—",
                      },
                      {
                        icon: <DollarOutlined />,
                        label: "السعر المتفق عليه",
                        value: `${detailBooking.totalPrice.toLocaleString("ar-IQ")} د.ع`,
                      },
                    ].map((row, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          marginBottom: 16,
                        }}
                      >
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: "#f8fafc",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#4f7df3",
                            border: "1px solid #f1f5f9",
                          }}
                        >
                          {row.icon}
                        </div>
                        <div>
                          <Text
                            style={{
                              color: "#94a3b8",
                              fontSize: 11,
                              display: "block",
                              marginBottom: 1,
                            }}
                          >
                            {row.label}
                          </Text>
                          <Text
                            strong
                            style={{ fontSize: 14, color: "#1e293b" }}
                          >
                            {row.value}
                          </Text>
                        </div>
                      </div>
                    ))}

                    {detailBooking.note && (
                      <div
                        style={{
                          background: "#fffbeb",
                          borderRadius: 12,
                          padding: "12px 16px",
                          marginBottom: 20,
                          border: "1px solid #fef3c7",
                        }}
                      >
                        <Text
                          style={{
                            color: "#92400e",
                            fontSize: 13,
                            lineHeight: 1.5,
                          }}
                        >
                          📝 {detailBooking.note}
                        </Text>
                      </div>
                    )}

                    <Divider style={{ margin: "16px 0" }} />
                    <Text
                      style={{
                        color: "#64748b",
                        fontSize: 12,
                        display: "block",
                        marginBottom: 10,
                      }}
                    >
                      تحويل حالة الحجز:
                    </Text>
                    <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
                      {Object.entries(STATUS_MAP).map(([key, sv]) => (
                        <Button
                          key={key}
                          size="small"
                          onClick={() =>
                            handleStatusChange(detailBooking.id, key)
                          }
                          style={{
                            borderRadius: 20,
                            border: `1.5px solid ${detailBooking.status === key ? sv.color : "#f1f5f9"}`,
                            background:
                              detailBooking.status === key ? sv.bg : "#fff",
                            color:
                              detailBooking.status === key
                                ? sv.color
                                : "#64748b",
                            fontWeight:
                              detailBooking.status === key ? 700 : 500,
                            height: 32,
                            paddingInline: 14,
                          }}
                        >
                          {sv.label}
                        </Button>
                      ))}
                    </div>

                    <div style={{ display: "flex", gap: 10 }}>
                      <Button
                        block
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(detailBooking)}
                        style={{
                          borderRadius: 12,
                          borderColor: "#4f7df3",
                          color: "#4f7df3",
                          height: 42,
                          fontWeight: 600,
                        }}
                      >
                        تعديل
                      </Button>
                      <Popconfirm
                        title="حذف الحجز نهائياً"
                        description="لا يمكن التراجع عن هذه الخطوة"
                        okText="نعم، حذف"
                        cancelText="إلغاء"
                        okButtonProps={{
                          danger: true,
                          style: { borderRadius: 8 },
                        }}
                        onConfirm={() => handleDelete(detailBooking.id)}
                      >
                        <Button
                          danger
                          block
                          icon={<DeleteOutlined />}
                          style={{
                            borderRadius: 12,
                            height: 42,
                            fontWeight: 600,
                          }}
                        >
                          حذف
                        </Button>
                      </Popconfirm>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div
                style={{
                  background: "#fff",
                  borderRadius: 18,
                  padding: "48px 24px",
                  boxShadow: "0 4px 12px rgba(0,0,0,.04)",
                  textAlign: "center",
                  border: "1.5px dashed #e2e8f0",
                }}
              >
                <CalendarOutlined
                  style={{ fontSize: 48, color: "#dbeafe", marginBottom: 16 }}
                />
                <Title level={5} style={{ margin: 0, color: "#94a3b8" }}>
                  تفاصيل الحجز
                </Title>
                <Text style={{ color: "#cbd5e1", fontSize: 13 }}>
                  اختر أي حجز من القائمة المجاورة لعرض كافة تفاصيله وإجراء
                  التعديلات
                </Text>
              </div>
            )}
          </div>
        </Col>
      </Row>

      {/* ─── Modal الإضافة / التعديل ─── */}
      <Modal
        title={
          <Title level={5} style={{ margin: 0 }}>
            {editingBooking ? "تعديل بيانات الحجز" : "تسجيل حجز جديد"}
          </Title>
        }
        open={isModalOpen}
        onOk={handleSave}
        onCancel={() => setIsModalOpen(false)}
        okText={editingBooking ? "حفظ التغييرات" : "تأكيد الحجز"}
        cancelText="إلغاء"
        confirmLoading={saveLoading}
        okButtonProps={{
          style: {
            background: "linear-gradient(135deg,#4f7df3,#7c5cbf)",
            border: "none",
            borderRadius: 10,
            height: 40,
            fontWeight: 600,
          },
        }}
        cancelButtonProps={{ style: { borderRadius: 10, height: 40 } }}
        centered
        width={520}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 16 }}
          requiredMark={false}
        >
          <Form.Item
            name="bookingDate"
            label={<Text strong>التاريخ</Text>}
            rules={[{ required: true, message: "يرجى تحديد التاريخ" }]}
          >
            <DatePicker
              format="dddd، DD MMMM YYYY"
              style={{ width: "100%", borderRadius: 10, height: 40 }}
              allowClear={false}
            />
          </Form.Item>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="startTime"
                label={<Text strong>وقت البدء</Text>}
                rules={[{ required: true }]}
              >
                <TimePicker
                  format="h:mm a"
                  style={{ width: "100%", borderRadius: 10, height: 40 }}
                  minuteStep={30}
                  needConfirm={false}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="endTime"
                label={<Text strong>وقت الانتهاء</Text>}
                rules={[{ required: true }]}
              >
                <TimePicker
                  format="h:mm a"
                  style={{ width: "100%", borderRadius: 10, height: 40 }}
                  minuteStep={30}
                  needConfirm={false}
                />
              </Form.Item>
            </Col>
          </Row>

          <div
            style={{
              background: "#f8fafc",
              borderRadius: 14,
              padding: 16,
              marginBottom: 16,
              border: "1px solid #f1f5f9",
            }}
          >
            <Row gutter={12}>
              <Col span={11}>
                <Form.Item
                  name="team1"
                  label={
                    <Text strong style={{ fontSize: 12 }}>
                      الفريق المتحدي (1)
                    </Text>
                  }
                  rules={[{ required: true }]}
                  style={{ marginBottom: 0 }}
                >
                  <Select
                    placeholder="اختر الفريق"
                    showSearch
                    style={{ borderRadius: 8 }}
                    options={teamOptions}
                  />
                </Form.Item>
              </Col>
              <Col
                span={2}
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  paddingBottom: 6,
                }}
              >
                <SwapOutlined style={{ color: "#cbd5e1" }} />
              </Col>
              <Col span={11}>
                <Form.Item
                  name="team2"
                  label={
                    <Text strong style={{ fontSize: 12 }}>
                      الفريق المنافس (2)
                    </Text>
                  }
                  rules={[{ required: true }]}
                  style={{ marginBottom: 0 }}
                >
                  <Select
                    placeholder="اختر الفريق"
                    showSearch
                    style={{ borderRadius: 8 }}
                    options={teamOptions}
                  />
                </Form.Item>
              </Col>
            </Row>
          </div>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="phone"
                label={<Text strong>رقم هاتف الفريق</Text>}
              >
                <Input
                  prefix={<PhoneOutlined style={{ color: "#94a3b8" }} />}
                  placeholder="07XXXXXXXXX"
                  style={{ borderRadius: 10, height: 40 }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="totalPrice"
                label={<Text strong>سعر الحجز (د.ع)</Text>}
                rules={[{ required: true }]}
              >
                <InputNumber
                  style={{ width: "100%", borderRadius: 10, height: 40 }}
                  min={0}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="note" label={<Text strong>ملاحظات إضافية</Text>}>
            <Input.TextArea
              rows={2}
              placeholder="مثال: دفع عربون 5 آلاف..."
              style={{ borderRadius: 10 }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
