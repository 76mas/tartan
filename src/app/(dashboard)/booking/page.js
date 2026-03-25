"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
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
  Tabs,
  Badge,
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
  LinkOutlined,
  CopyOutlined,
  GlobalOutlined,
  UsergroupAddOutlined,
  MinusCircleOutlined,
} from "@ant-design/icons";
import Link from "next/link";
import dayjs from "dayjs";
import "dayjs/locale/ar";
import {
  getBookingsAction,
  getTeamsForBookingAction,
  createBookingAction,
  updateBookingAction,
  updateBookingStatusAction,
  deleteBookingAction,
  getBookingLinksAction,
  createBookingLinkAction,
  deleteBookingLinkAction,
} from "./action";

dayjs.locale("ar");

const { Title, Text } = Typography;

// ── الثوابت ───────────────────────────────────────────────────
const HOUR_START = 8;
const HOUR_END = 28; // تم التمديد للـ 4 فجراً
const HOURS = Array.from(
  { length: HOUR_END - HOUR_START + 1 },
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
  public_link: {
    label: "رابط عام",
    color: "#8b5cf6",
    bg: "#f5f3ff",
    border: "#ddd6fe",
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
  let hour = d.hour(); // 0-23
  let min = d.minute();

  // إذا كانت الساعة 0 (12 منتصف الليل) أو حتى 7 صباحاً، نعتبرها تابعة للسهرة (24-31)
  if (hour < 8) {
    hour += 24;
  }

  return hour + min / 60;
}

// ── شريط Timeline ─────────────────────────────────────────────
function BookingSlot({ booking, isSelected, onClick }) {
  const startFrac = toHourFrac(booking.startTime);
  const endFrac = toHourFrac(booking.endTime);
  const right = ((startFrac - HOUR_START) / (HOUR_END - HOUR_START)) * 100;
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
            {(booking.totalPrice || booking.price || 0).toLocaleString("ar-IQ")} د.ع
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
          right: `${right}%`,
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

  // حالات روابط الحجز العامة
  const [activeTab, setActiveTab] = useState("1");
  const [links, setLinks] = useState([]);
  const [linkLoading, setLinkLoading] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linkForm] = Form.useForm();
  const [viewLinkPlayers, setViewLinkPlayers] = useState(null);

  const searchParams = useSearchParams();
  const router = useRouter();

  // جلب البيانات عند التحميل
  useEffect(() => {
    fetchBookings();
    fetchTeams();
    fetchLinks();
    
    if (searchParams.get("add") === "true") {
      setIsModalOpen(true);
      router.replace("/booking");
    }

    const timer = setInterval(() => setNow(dayjs()), 60000);
    return () => clearInterval(timer);
  }, []);

  const fetchLinks = async () => {
    setLinkLoading(true);
    const res = await getBookingLinksAction();
    if (res.success) setLinks(res.data);
    setLinkLoading(false);
  };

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

  // هل اليوم المختار هو "اليوم التشغيلي" الحالي؟
  // اليوم التشغيلي يبدأ 8ص وينتهي 4ص فجر اليوم التالي
  const isToday = useMemo(() => {
    const todayShifted = now.hour() < 8 ? now.subtract(1, "day") : now;
    return selectedDate.isSame(todayShifted, "day");
  }, [selectedDate, now]);

  // حجوزات اليوم المختار (من 8ص اليوم إلى 4ص فغداً)
  const dayBookings = useMemo(() => {
    const ds = selectedDate.format("YYYY-MM-DD");
    const nextDay = selectedDate.add(1, "day").format("YYYY-MM-DD");

    const filteredBookings = bookings
      .filter((b) => {
        const bStart = dayjs(b.startTime);
        const bDate = bStart.format("YYYY-MM-DD");
        const hour = bStart.hour();

        // حجز يبدأ بالنهار (من 8ص فما فوق) ويوافق نفس اليوم المختار
        if (hour >= 8 && bDate === ds) return true;
        // حجز يبدأ بالفجر (0ص إلى 7ص) ويوافق اليوم التالي لليوم المختار
        if (hour < 8 && bDate === nextDay) return true;

        return false;
      });

    const filteredLinks = links
      .filter((l) => {
        const lStart = dayjs(l.matchTime);
        const lDate = lStart.format("YYYY-MM-DD");
        const hour = lStart.hour();

        if (hour >= 8 && lDate === ds) return true;
        if (hour < 8 && lDate === nextDay) return true;
        return false;
      })
      .map(l => {
        const registeredCount = l.players?.reduce((sum, p) => sum + (parseInt(p["كم شخص تحجز؟"]) || 1), 0) || 0;
        return {
          id: l.id,
          startTime: l.matchTime,
          endTime: l.matchEndTime || dayjs(l.matchTime).add(1.5, 'hour').toISOString(),
          team1: l.title,
          team2: "رابط حجز عام",
          status: "public_link", 
          isPublic: true,
          price: (l.price || 10000) * registeredCount,
          registeredCount
        };
      });

    return [...filteredBookings, ...filteredLinks].sort(
      (a, b) => dayjs(a.startTime).valueOf() - dayjs(b.startTime).valueOf(),
    );
  }, [bookings, links, selectedDate]);

  // إحصائيات
  const stats = useMemo(() => {
    const active = dayBookings.filter((b) => b.status !== "cancelled");
    return {
      total: dayBookings.length,
      revenue: active.reduce((s, b) => s + (b.totalPrice || b.price || 0), 0),
      confirmed: dayBookings.filter((b) => b.status === "confirmed").length,
      completed: dayBookings.filter((b) => b.status === "completed").length,
      cancelled: dayBookings.filter((b) => b.status === "cancelled").length,
    };
  }, [dayBookings]);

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
      let start = values.startTime
        .year(date.year())
        .month(date.month())
        .date(date.date());
      let end = values.endTime
        .year(date.year())
        .month(date.month())
        .date(date.date());

      // إذا كان وقت الانتهاء أصغر من أو يساوي وقت البدء، فهذا يعني أن الحجز يعبر منتصف الليل (ليوم غد)
      if (end.isBefore(start) || end.isSame(start)) {
        end = end.add(1, "day");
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

  const handleStatusChange = async (id, status) => {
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
  };

  const handleCreateLink = async () => {
    try {
      const values = await linkForm.validateFields();
      setSaveLoading(true);

      // دمج التاريخ والوقت في حقل واحد للبداية
      const date = values.bookingDate;
      const startTime = values.startTime;
      const startCombined = date
        .hour(startTime.hour())
        .minute(startTime.minute())
        .second(0)
        .toISOString();

      // دمج التاريخ والوقت للنهاية
      let endCombined = null;
      if (values.endTime) {
        let endDate = date;
        // إذا كان وقت الانتهاء قبل وقت البدء، يعني عبرنا منتصف الليل
        if (values.endTime.isBefore(startTime)) {
          endDate = date.add(1, "day");
        }
        endCombined = endDate
          .hour(values.endTime.hour())
          .minute(values.endTime.minute())
          .second(0)
          .toISOString();
      }

      const payload = {
        title: values.title,
        description: values.description,
        location: values.location,
        price: values.price,
        matchTime: startCombined,
        matchEndTime: endCombined,
        maxPlayers: values.maxPlayers,
        questions: values.questions,
      };

      const res = await createBookingLinkAction(payload);
      if (res.success) {
        messageApi.success("تم إنشاء الرابط العام بنجاح");
        setIsLinkModalOpen(false);
        linkForm.resetFields();
        fetchLinks();
      } else {
        messageApi.error(res.error);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteLink = async (id) => {
    const res = await deleteBookingLinkAction(id);
    if (res.success) {
      messageApi.success("تم حذف الرابط");
      fetchLinks();
    } else {
      messageApi.error(res.error);
    }
  };

  const copyToClipboard = (id) => {
    const url = `${window.location.origin}/publicgame/${id}`;
    navigator.clipboard.writeText(url);
    messageApi.success("تم نسخ الرابط إلى الحافظة");
  };

  const watchTeam1 = Form.useWatch("team1", form);

  return (
    <>
      {ctx}
      <style>{`
        .bslot:hover{filter:brightness(.94);transform:scaleY(1.06);z-index:20;}
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.2); opacity: 1; }
          100% { transform: scale(1); opacity: 0.8; }
        }
      `}</style>

      {/* ─── الهيدر ─── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <Title level={4} style={{ margin: 0, color: "#1e293b" }}>
            إدارة الحجوزات
          </Title>
          <Text style={{ color: "#94a3b8", fontSize: 13 }}>
            إدارة حجوزات الفرق وروابط الحجز العامة
          </Text>
        </div>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        type="card"
        className="custom-tabs"
        items={[
          {
            key: "1",
            label: (
              <span>
                <CalendarOutlined /> حجوزات الفرق
              </span>
            ),
            children: (
              <div style={{ marginTop: 10 }}>
                {/* ─── أكشنات الحجز ─── */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginBottom: 20,
                  }}
                >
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
                    حجز جديد للفرق
                  </Button>
                </div>

                {/* ─── إحصائيات ─── */}
                <Row gutter={[12, 12]} style={{ marginBottom: 20 }}>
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
                    <Col xs={12} sm={12} lg={6} key={i}>
                      <div
                        style={{
                          background: "#fff",
                          borderRadius: 16,
                          padding: "14px 16px",
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          boxShadow: "0 4px 12px rgba(0,0,0,.03)",
                          height: "100%",
                        }}
                      >
                        <div
                          style={{
                            width: "clamp(32px, 8vw, 44px)",
                            height: "clamp(32px, 8vw, 44px)",
                            borderRadius: 10,
                            background: s.bg,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: s.color,
                            fontSize: "clamp(16px, 4vw, 20px)",
                            flexShrink: 0,
                          }}
                        >
                          {s.icon}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Text
                            style={{
                              color: "#94a3b8",
                              fontSize: 11,
                              display: "block",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {s.label}
                          </Text>
                          <Text
                            strong
                            style={{
                              fontSize: "clamp(14px, 4vw, 18px)",
                              color: "#1e293b",
                              display: "block",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {s.value}
                            <span
                              style={{
                                fontSize: 10,
                                color: "#94a3b8",
                                fontWeight: 400,
                                marginRight: 2,
                              }}
                            >
                              {s.suffix}
                            </span>
                          </Text>
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>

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
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 12 }}
                  >
                    <Button
                      type="text"
                      icon={<RightOutlined />}
                      onClick={() =>
                        setSelectedDate((d) => d.subtract(1, "day"))
                      }
                    />
                    <div style={{ textAlign: "center", minWidth: 140 }}>
                      <Text strong style={{ fontSize: 18 }}>
                        {selectedDate.format("dddd")}
                      </Text>
                      <Text
                        style={{
                          display: "block",
                          color: "#64748b",
                          fontSize: 13,
                        }}
                      >
                        {selectedDate.format("DD / MM / YYYY")}
                      </Text>
                    </div>
                    <Button
                      type="text"
                      icon={<LeftOutlined />}
                      onClick={() => setSelectedDate((d) => d.add(1, "day"))}
                    />
                  </div>
                  <DatePicker
                    value={selectedDate}
                    onChange={(d) => d && setSelectedDate(d)}
                    format="DD/MM/YYYY"
                    allowClear={false}
                    style={{ borderRadius: 10, width: 160 }}
                  />
                </div>

                <Row gutter={[20, 20]}>
                  <Col xs={24} lg={16}>
                    <Card
                      bordered={false}
                      loading={loading}
                      style={{
                        borderRadius: 16,
                        boxShadow: "0 4px 12px rgba(0,0,0,.04)",
                      }}
                      bodyStyle={{ padding: 0 }}
                    >
                      <div
                        style={{
                          padding: "16px 24px",
                          borderBottom: "1px solid #f1f5f9",
                        }}
                      >
                        <Text strong>
                          <ClockCircleOutlined
                            style={{ marginLeft: 8, color: "#4f7df3" }}
                          />
                          جدول المواعيد
                        </Text>
                      </div>
                      <div style={{ overflowX: "auto", padding: "16px 0" }}>
                        <div style={{ minWidth: 700, padding: "0 24px" }}>
                          <div style={{ position: "relative", height: 24, marginBottom: 8, direction: "rtl" }}>
                            {HOURS.map((h) => {
                              const pos = ((h - HOUR_START) / (HOUR_END - HOUR_START)) * 100;
                              return (
                                <div
                                  key={h}
                                  style={{
                                    position: "absolute",
                                    right: `${pos}%`,
                                    transform: "translateX(50%)",
                                    textAlign: "center",
                                    width: 40,
                                  }}
                                >
                                  <Text style={{ fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap" }}>
                                    {h < 12
                                      ? `${h}ص`
                                      : h === 12
                                        ? "12م"
                                        : h < 24
                                          ? `${h - 12}م`
                                          : h === 24
                                            ? "12ص"
                                            : `${h - 24}ص`}
                                  </Text>
                                </div>
                              );
                            })}
                          </div>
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
                                direction: "rtl"
                              }}
                            >
                              {Array.from({ length: HOUR_END - HOUR_START }).map((_, i) => (
                                <div
                                  key={i}
                                  style={{
                                    flex: 1,
                                    borderLeft: i < (HOUR_END - HOUR_START) ? "1px dashed #e2e8f0" : "none",
                                  }}
                                />
                              ))}
                            </div>
                             {dayBookings.map((b) => (
                               <BookingSlot
                                 key={b.id}
                                 booking={b}
                                 isSelected={detailBooking?.id === b.id}
                                 onClick={setDetailBooking}
                               />
                             ))}

                             {/* مؤشر الوقت الحالي */}
                             {isToday && (() => {
                               const nowHour = now.hour();
                               const nowMin = now.minute();
                               // تحويل الوقت الفعلي لنفس مقياس التايم لاين (8ص الي 3فجرا)
                               let currentFrac = nowHour + nowMin / 60;
                               if (nowHour < 8) currentFrac += 24; // معالجة ساعات الفجر (0, 1, 2)

                               if (currentFrac >= HOUR_START && currentFrac <= HOUR_END) {
                                 const leftPercent = ((currentFrac - HOUR_START) / (HOUR_END - HOUR_START)) * 100;
                                 return (
                                   <div
                                     style={{
                                       position: "absolute",
                                       right: `${leftPercent}%`,
                                       top: -4,
                                       bottom: -4,
                                       width: 2,
                                       background: "#ef4444",
                                       zIndex: 50,
                                       pointerEvents: "none",
                                       transition: "right 0.3s ease",
                                     }}
                                   >
                                     <div
                                       style={{
                                         position: "absolute",
                                         top: 0,
                                         right: -4,
                                         width: 10,
                                         height: 10,
                                         borderRadius: "50%",
                                         background: "#ef4444",
                                         boxShadow: "0 0 10px rgba(239, 68, 68, 0.5)",
                                         animation: "pulse 1.5s infinite"
                                       }}
                                     />
                                   </div>
                                 );
                               }
                             })()}
                           </div>
                        </div>
                      </div>
                      <Divider style={{ margin: 0 }} />
                      <div style={{ padding: 24 }}>
                        {dayBookings.length === 0 ? (
                          <Empty description="لا توجد حجوزات" />
                        ) : (
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 10,
                            }}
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
                                    padding: "12px 16px",
                                    borderRadius: 14,
                                    background: isActive ? s.bg : "#fcfdfe",
                                    border: `1.5px solid ${isActive ? s.color : "#f1f5f9"}`,
                                    cursor: "pointer",
                                    flexWrap: "wrap",
                                  }}
                                >
                                  <div style={{ display: "flex", alignItems: "center", gap: 10, flex: "1 1 200px", minWidth: 0 }}>
                                    <Text style={{ color: "#94a3b8", fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
                                      {i + 1}
                                    </Text>
                                    <Avatar size={32} style={{ background: s.color, flexShrink: 0 }}>
                                      {b.team1?.[0]}
                                    </Avatar>
                                    <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0, flex: 1 }}>
                                      <Text strong style={{ fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100px" }}>
                                        {b.team1}
                                      </Text>
                                      <Tag style={{ fontSize: 10, margin: 0 }}>VS</Tag>
                                      <Text strong style={{ fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100px" }}>
                                        {b.team2 || "فريق خارجي"}
                                      </Text>
                                    </div>
                                  </div>

                                  <div style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", flex: "1 1 auto" }}>
                                    <Text style={{ fontSize: 12, color: "#64748b", whiteSpace: "nowrap" }}>
                                      <ClockCircleOutlined style={{ marginLeft: 4 }} />
                                      {fmtTime(b.startTime)} - {fmtTime(b.endTime)}
                                    </Text>
                                    <Tag color={s.color} style={{ margin: 0, fontSize: 11, borderRadius: 6, paddingInline: 8 }}>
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
                  <Col xs={24} lg={8}>
                    {detailBooking ? (
                      <div
                        style={{
                          background: "#fff",
                          borderRadius: 18,
                          padding: 24,
                          boxShadow: "0 6px 20px rgba(0,0,0,.06)",
                        }}
                      >
                        <Title level={5}>تفاصيل الحجز</Title>
                        <Divider style={{ margin: "12px 0" }} />
                        <Text
                          strong
                          style={{ display: "block", marginBottom: 8 }}
                        >
                          {detailBooking.team1} {detailBooking.isPublic ? "" : `VS ${detailBooking.team2 || "فريق خارجي"}`}
                        </Text>
                        <Text style={{ color: "#64748b", display: "block" }}>
                          {fmtTime(detailBooking.startTime)} -{" "}
                          {fmtTime(detailBooking.endTime)}
                        </Text>
                        <Text style={{ display: "block", marginTop: 12 }}>
                          السعر: {(detailBooking.price || detailBooking.totalPrice || 0).toLocaleString()} د.ع
                        </Text>
                        
                        {detailBooking.isPublic ? (
                          <div style={{ marginTop: 24 }}>
                            <Link href={`/booking/${detailBooking.id}`}>
                              <Button type="primary" block icon={<UsergroupAddOutlined />}>
                                عرض قائمة المسجلين
                              </Button>
                            </Link>
                          </div>
                        ) : (
                          <>
                            <div style={{ marginTop: 20 }}>
                              <Text type="secondary" style={{ fontSize: 12, display: "block", marginBottom: 8 }}>تغيير الحالة:</Text>
                              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                {Object.entries(STATUS_MAP).map(([key, s]) => (
                                  <Button 
                                    key={key}
                                    size="small"
                                    onClick={() => handleStatusChange(detailBooking.id, key)}
                                    style={{ 
                                      flex: 1, 
                                      fontSize: 12,
                                      borderRadius: 8,
                                      background: detailBooking.status === key ? s.color : "#fff",
                                      color: detailBooking.status === key ? "#fff" : s.color,
                                      border: `1.5px solid ${s.color}`,
                                      opacity: detailBooking.status === key ? 1 : 0.7
                                    }}
                                  >
                                    {s.label}
                                  </Button>
                                ))}
                              </div>
                            </div>

                            <Divider style={{ margin: "16px 0" }} />
                            <div style={{ display: "flex", gap: 10 }}>
                              <Button
                                block
                                onClick={() => handleEdit(detailBooking)}
                              >
                                تعديل
                              </Button>
                              <Popconfirm
                                title="حذف الحجز؟"
                                onConfirm={() => handleDelete(detailBooking.id)}
                              >
                                <Button danger block>
                                  حذف
                                </Button>
                              </Popconfirm>
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <Card style={{ textAlign: "center", borderRadius: 18 }}>
                        <Text style={{ color: "#94a3b8" }}>
                          اختر حجزاً لعرض التفاصيل
                        </Text>
                      </Card>
                    )}
                  </Col>
                </Row>
              </div>
            ),
          },
          {
            key: "2",
            label: (
              <span>
                <GlobalOutlined /> روابط الحجز العامة
              </span>
            ),
            children: (
              <div style={{ marginTop: 16 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 24,
                  }}
                >
                  <div>
                    <Title level={5} style={{ margin: 0 }}>
                      روابط المباريات المفتوحة
                    </Title>
                    <Text style={{ color: "#94a3b8", fontSize: 13 }}>
                      شارك هذه الروابط ليتمكن اللاعبون من التسجيل بشكل فردي
                    </Text>
                  </div>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => {
                      linkForm.resetFields();
                      linkForm.setFieldsValue({
                        questions: [
                          {
                            label: "الاسم الثلاثي",
                            type: "text",
                            required: true,
                          },
                          {
                            label: "رقم الواتساب",
                            type: "text",
                            required: true,
                          },
                          { label: "العمر", type: "number", required: true },
                          {
                            label: "كم شخص تحجز؟",
                            type: "number",
                            required: true,
                          },
                        ],
                      });
                      setIsLinkModalOpen(true);
                    }}
                    style={{
                      borderRadius: 10,
                      background: "#10b981",
                      border: "none",
                    }}
                  >
                    إنشاء رابط جديد
                  </Button>
                </div>

                {linkLoading ? (
                  <Card loading style={{ borderRadius: 16 }} />
                ) : links.length === 0 ? (
                  <Empty description="لا توجد روابط حجز عامة حالياً" />
                ) : (
                  <Row gutter={[20, 20]}>
                    {links.map((link) => (
                      <Col xs={24} md={12} key={link.id}>
                        <Card
                          bordered={false}
                          style={{
                            borderRadius: 18,
                            boxShadow: "0 4px 12px rgba(0,0,0,.04)",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              marginBottom: 12,
                            }}
                          >
                            <Text strong style={{ fontSize: 16 }}>
                              {link.title}
                            </Text>
                            <Tag color="cyan">
                              {link.price.toLocaleString()} د.ع / شخص
                            </Tag>
                          </div>
                          <div style={{ marginBottom: 16 }}>
                            <Text
                              style={{
                                display: "block",
                                color: "#64748b",
                                fontSize: 13,
                              }}
                            >
                              <CalendarOutlined />{" "}
                              {dayjs(link.matchTime).format(
                                "dddd، DD MMMM YYYY - h:mm a",
                              )}
                            </Text>
                            <Link
                              href={link.location}
                              target="_blank"
                              style={{
                                display: "block",
                                color: "#10b981",
                                fontSize: 13,
                              }}
                            >
                              <GlobalOutlined /> رابط الموقع
                            </Link>
                          </div>
                          <div
                            style={{
                              background: "#f8fafc",
                              borderRadius: 12,
                              padding: 12,
                              marginBottom: 20,
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Text>
                              المسجلين:
                              <Text strong color="#4f7df3">
                                {(link.players?.reduce(
                                  (sum, p) =>
                                    sum + (parseInt(p["كم شخص تحجز؟"]) || 1),
                                  0,
                                ) || 0).toLocaleString()}{" "}
                                / {link.maxPlayers}
                              </Text>
                            </Text>
                            <Link href={`/booking/${link.id}`}>
                              <Button size="small" type="link">
                                عرض القائمة
                              </Button>
                            </Link>
                          </div>
                          <div style={{ display: "flex", gap: 8 }}>
                            <Button
                              block
                              type="primary"
                              icon={<CopyOutlined />}
                              onClick={() => copyToClipboard(link.id)}
                              style={{ borderRadius: 10 }}
                            >
                              نسخ الرابط
                            </Button>
                            <Popconfirm
                              title="حذف الرابط؟"
                              onConfirm={() => handleDeleteLink(link.id)}
                            >
                              <Button
                                danger
                                icon={<DeleteOutlined />}
                                style={{ borderRadius: 10 }}
                              />
                            </Popconfirm>
                          </div>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </div>
            ),
          },
        ]}
      />

      {/* ─── Modal إدارة الحجز (فرق) ─── */}
      <Modal
        title={editingBooking ? "تعديل حجز" : "حجز جديد"}
        open={isModalOpen}
        onOk={handleSave}
        onCancel={() => setIsModalOpen(false)}
        confirmLoading={saveLoading}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="bookingDate"
            label="التاريخ"
            rules={[{ required: true }]}
          >
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="startTime"
                label="من"
                rules={[{ required: true }]}
              >
                <TimePicker style={{ width: "100%" }} format="h:mm a" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="endTime"
                label="إلى"
                rules={[{ required: true }]}
              >
                <TimePicker style={{ width: "100%" }} format="h:mm a" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="team1"
                label="فريق 1"
                rules={[{ required: true }]}
              >
                <Select options={teamOptions} showSearch />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="team2"
                label="فريق 2"
                rules={[{ required: true }]}
              >
                <Select options={teamOptions} showSearch />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="totalPrice"
                label="السعر"
                rules={[{ required: true }]}
              >
                <InputNumber style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="الحالة"
                rules={[{ required: true }]}
              >
                <Select>
                  {Object.entries(STATUS_MAP).map(([key, s]) => (
                    <Select.Option key={key} value={key}>
                      <Badge color={s.color} text={s.label} />
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="note" label="ملاحظات">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      {/* ─── Modal إنشاء رابط عام ─── */}
      <Modal
        title="إنشاء رابط حجز عام"
        open={isLinkModalOpen}
        onOk={handleCreateLink}
        onCancel={() => setIsLinkModalOpen(false)}
        confirmLoading={saveLoading}
        okText="إنشاء الرابط"
        cancelText="إلغاء"
        centered
        destroyOnClose
      >
        <Form form={linkForm} layout="vertical">
          <Form.Item
            name="title"
            label="عنوان المباراة"
            rules={[{ required: true }]}
          >
            <Input placeholder="مثل: كلاسيكو السبت" />
          </Form.Item>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item
                name="bookingDate"
                label="التاريخ"
                rules={[{ required: true }]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="startTime"
                label="من"
                rules={[{ required: true }]}
              >
                <TimePicker style={{ width: "100%" }} format="h:mm a" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="endTime"
                label="إلى"
                rules={[{ required: true }]}
              >
                <TimePicker style={{ width: "100%" }} format="h:mm a" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="price" label="السعر للشخص" initialValue={10000}>
                <InputNumber style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="maxPlayers"
                label="عدد اللاعبين الكلي"
                initialValue={26}
              >
                <InputNumber style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            rules={[{ required: true }]}
            name="location"
            label="الموقع"
          >
            <Input placeholder="رابط موقع الملعب" />
          </Form.Item>
          <Form.Item name="description" label="وصف">
            <Input.TextArea rows={2} />
          </Form.Item>

          <Divider dashed>الأسئلة الإضافية</Divider>
          <Form.List name="questions">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <div
                    key={key}
                    style={{
                      background: "#f8fafc",
                      padding: "20px 16px 4px 16px",
                      borderRadius: 12,
                      marginBottom: 16,
                      position: "relative",
                      border: "1px solid #e2e8f0",
                    }}
                  >
                    {linkForm.getFieldValue(["questions", name, "label"]) !==
                      "كم شخص تحجز؟" && (
                      <Button
                        type="text"
                        danger
                        icon={<MinusCircleOutlined />}
                        onClick={() => remove(name)}
                        style={{ position: "absolute", top: 8, left: 8 }}
                      />
                    )}
                    <Row gutter={12}>
                      <Col span={12}>
                        <Form.Item
                          {...restField}
                          name={[name, "label"]}
                          label="عنوان السؤال"
                          rules={[{ required: true, message: "مطلوب" }]}
                        >
                          <Input placeholder="مثل: هل تعاني من أي إصابات؟" />
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item
                          {...restField}
                          name={[name, "type"]}
                          label="نوع الإجابة"
                          rules={[{ required: true, message: "مطلوب" }]}
                        >
                          <Select>
                            <Select.Option value="text">نص قصير</Select.Option>
                            <Select.Option value="number">رقم</Select.Option>
                            <Select.Option value="select">
                              قائمة منسدلة (Select)
                            </Select.Option>
                            <Select.Option value="radio">
                              خيارات واحدة (Radio)
                            </Select.Option>
                          </Select>
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        <Form.Item
                          {...restField}
                          name={[name, "required"]}
                          label="مطلوب؟"
                          valuePropName="checked"
                          initialValue={true}
                        >
                          <Select>
                            <Select.Option value={true}>نعم</Select.Option>
                            <Select.Option value={false}>
                              لا (اختياري)
                            </Select.Option>
                          </Select>
                        </Form.Item>
                      </Col>
                    </Row>

                    <Form.Item
                      noStyle
                      shouldUpdate={(prevValues, currentValues) =>
                        prevValues.questions?.[name]?.type !==
                        currentValues.questions?.[name]?.type
                      }
                    >
                      {() => {
                        const type = linkForm.getFieldValue([
                          "questions",
                          name,
                          "type",
                        ]);
                        if (type === "select" || type === "radio") {
                          return (
                            <Form.Item
                              {...restField}
                              name={[name, "options"]}
                              label="الخيارات (افصل بينها بفاصلة ,)"
                              rules={[
                                { required: true, message: "أدخل الخيارات" },
                              ]}
                            >
                              <Input placeholder="مثل: نعم, لا, ربما" />
                            </Form.Item>
                          );
                        }
                        return null;
                      }}
                    </Form.Item>
                  </div>
                ))}
                <Form.Item>
                  <Button
                    type="dashed"
                    onClick={() => add({ type: "text" })}
                    block
                    icon={<PlusOutlined />}
                  >
                    إضافة سؤال جديد
                  </Button>
                </Form.Item>
              </>
            )}
          </Form.List>
        </Form>
      </Modal>

      {/* ─── Modal عرض اللاعبين المسجلين ─── */}
      <Modal
        title={`اللاعبون المسجلون - ${viewLinkPlayers?.title}`}
        open={!!viewLinkPlayers}
        onCancel={() => setViewLinkPlayers(null)}
        footer={null}
        width={600}
      >
        <div style={{ maxHeight: 400, overflowY: "auto" }}>
          {viewLinkPlayers?.players?.length === 0 ? (
            <Empty description="لا يوجد مسجلون بعد" />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {viewLinkPlayers?.players?.map((p, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: 12,
                    background: "#f8fafc",
                    borderRadius: 10,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <Text strong>{p.name}</Text>{" "}
                    {p.age && <Text type="secondary">({p.age} سنة)</Text>}
                    <div style={{ fontSize: 12, color: "#64748b" }}>
                      رقم: {p.phone} | المركز:{" "}
                      {p.role === "gk" ? "حارس" : "لاعب"}
                    </div>
                  </div>
                  <Tag color="blue">{p.count} أشخاص</Tag>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
