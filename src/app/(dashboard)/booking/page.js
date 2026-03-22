"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Typography, Button, Modal, Form, Input, Select,
  TimePicker, DatePicker, Tag, Tooltip, Popconfirm,
  message, Row, Col, Avatar, Divider, Empty,
} from "antd";
import {
  PlusOutlined, LeftOutlined, RightOutlined,
  EditOutlined, DeleteOutlined, PhoneOutlined,
  ClockCircleOutlined, DollarOutlined, CalendarOutlined,
  CheckOutlined, SwapOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import "dayjs/locale/ar";
import { recentBookings as initialBookings, teams } from "@/lib/fakedata";

dayjs.locale("ar");

const { Title, Text } = Typography;

// ── الثوابت ───────────────────────────────────────────────────
const HOUR_START = 8;
const HOUR_END   = 24;
const HOURS      = Array.from({ length: HOUR_END - HOUR_START }, (_, i) => i + HOUR_START);

const STATUS_MAP = {
  confirmed: { label: "مؤكد",  color: "#4f7df3", bg: "#eef2ff", border: "#c7d9ff" },
  completed: { label: "منتهي", color: "#10b981", bg: "#ecfdf5", border: "#a7f3d0" },
  cancelled: { label: "ملغي",  color: "#ef4444", bg: "#fff1f0", border: "#fecaca" },
};

// الاسم المختصر للعرض "فريق1 ضد فريق2" أو أحرف أولى على الـ Timeline
function matchLabel(b)      { return `${b.team1} ضد ${b.team2}`; }
function matchShort(b)      { return `${b.team1?.[0] ?? "؟"}/${b.team2?.[0] ?? "؟"}`; }
function fmtTime(iso)       { return dayjs(iso).format("h:mm a"); }
function toHourFrac(iso)    { const d = dayjs(iso); return d.hour() + d.minute() / 60; }

// ── شريط Timeline ─────────────────────────────────────────────
function BookingSlot({ booking, isSelected, onClick }) {
  const startFrac = toHourFrac(booking.startTime);
  const endFrac   = toHourFrac(booking.endTime);
  const left      = ((startFrac - HOUR_START) / (HOUR_END - HOUR_START)) * 100;
  const width     = ((endFrac - startFrac)    / (HOUR_END - HOUR_START)) * 100;
  const s         = STATUS_MAP[booking.status] ?? STATUS_MAP.confirmed;
  const narrow    = (endFrac - startFrac) < 0.6;

  return (
    <Tooltip title={
      <div style={{ direction: "rtl", minWidth: 160 }}>
        <Text strong style={{ color: "#fff", display: "block", marginBottom: 2 }}>{matchLabel(booking)}</Text>
        <Text style={{ color: "rgba(255,255,255,.8)", fontSize: 12 }}>{fmtTime(booking.startTime)} – {fmtTime(booking.endTime)}</Text>
        <br /><Text style={{ color: "rgba(255,255,255,.8)", fontSize: 12 }}>{booking.totalPrice.toLocaleString("ar-IQ")} د.ع</Text>
      </div>
    } placement="top">
      <div
        onClick={() => onClick(booking)}
        style={{
          position: "absolute", right: `${left}%`, width: `${width}%`,
          top: 6, bottom: 6, background: s.bg,
          border: `1.5px solid ${isSelected ? s.color : s.border}`,
          borderRadius: 8, cursor: "pointer", overflow: "hidden",
          display: "flex", alignItems: "center",
          paddingInline: narrow ? 4 : 10, transition: "all .15s",
          boxShadow: isSelected ? `0 0 0 2px ${s.color}40` : "none",
        }}
      >
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 4, background: s.color, borderRadius: "0 8px 8px 0" }} />
        <Text style={{ fontSize: narrow ? 10 : 12, color: s.color, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingInlineEnd: 6 }}>
          {narrow ? matchShort(booking) : matchLabel(booking)}
        </Text>
      </div>
    </Tooltip>
  );
}

// ── الصفحة ────────────────────────────────────────────────────
export default function BookingPage() {
  const [selectedDate,   setSelectedDate]   = useState(dayjs());
  const [bookings,       setBookings]       = useState(initialBookings);
  const [isModalOpen,    setIsModalOpen]    = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [detailBooking,  setDetailBooking]  = useState(null);
  const [form]                              = Form.useForm();
  const [messageApi, ctx]                   = message.useMessage();
  const [now, setNow]                       = useState(dayjs());

  // تحديث الوقت الحالي كل دقيقة لضمان دقة السهم
  useEffect(() => {
    const timer = setInterval(() => setNow(dayjs()), 60000);
    return () => clearInterval(timer);
  }, []);

  // حجوزات اليوم المختار
  const dayBookings = useMemo(() => {
    const ds = selectedDate.format("YYYY-MM-DD");
    return bookings
      .filter(b => dayjs(b.startTime).format("YYYY-MM-DD") === ds)
      .sort((a, b) => dayjs(a.startTime).valueOf() - dayjs(b.startTime).valueOf());
  }, [bookings, selectedDate]);

  // إحصائيات
  const stats = useMemo(() => {
    const active = dayBookings.filter(b => b.status !== "cancelled");
    return {
      total:     dayBookings.length,
      revenue:   active.reduce((s, b) => s + b.totalPrice, 0),
      confirmed: dayBookings.filter(b => b.status === "confirmed").length,
      completed: dayBookings.filter(b => b.status === "completed").length,
      cancelled: dayBookings.filter(b => b.status === "cancelled").length,
    };
  }, [dayBookings]);

  const isToday = selectedDate.isSame(dayjs(), "day");
  const teamOptions = teams.map(t => ({ value: t.name, label: t.name }));

  // ── فتح Modal الإضافة ──
  function handleAdd() {
    setEditingBooking(null);
    form.resetFields();
    form.setFieldsValue({
      bookingDate: selectedDate,
      startTime:   dayjs().hour(8).minute(0),
      endTime:     dayjs().hour(9).minute(0),
      status:      "confirmed",
      totalPrice:  25000,
    });
    setIsModalOpen(true);
  }

  // ── فتح Modal التعديل ──
  function handleEdit(b) {
    setDetailBooking(null);
    setEditingBooking(b);
    form.setFieldsValue({
      team1:       b.team1,
      team2:       b.team2,
      phone:       b.phone,
      bookingDate: dayjs(b.startTime),
      startTime:   dayjs(b.startTime),
      endTime:     dayjs(b.endTime),
      totalPrice:  b.totalPrice,
      status:      b.status,
      note:        b.note,
    });
    setIsModalOpen(true);
  }

  // ── الحفظ ──
  function handleSave() {
    form.validateFields().then((values) => {
      if (values.team1 === values.team2) {
        messageApi.error("يجب أن يكون الفريقان مختلفَين"); return;
      }
      const date  = values.bookingDate;
      const start = values.startTime.year(date.year()).month(date.month()).date(date.date());
      const end   = values.endTime.year(date.year()).month(date.month()).date(date.date());

      if (!end.isAfter(start)) { messageApi.error("وقت الانتهاء يجب أن يكون بعد وقت البدء"); return; }

      // تحقق من تعارض الوقت
      const conflict = dayBookings.find(b => {
        if (editingBooking && b.id === editingBooking.id) return false;
        const bStart = toHourFrac(b.startTime), bEnd = toHourFrac(b.endTime);
        const nStart = toHourFrac(start.toISOString()), nEnd = toHourFrac(end.toISOString());
        return nStart < bEnd && nEnd > bStart;
      });
      if (conflict) { messageApi.error(`يوجد تعارض مع حجز ${matchLabel(conflict)}`); return; }

      const newData = {
        team1:      values.team1,
        team2:      values.team2,
        phone:      values.phone ?? "",
        startTime:  start.toISOString(),
        endTime:    end.toISOString(),
        totalPrice: Number(values.totalPrice) || 25000,
        status:     values.status ?? "confirmed",
        note:       values.note ?? "",
      };

      if (editingBooking) {
        setBookings(prev => prev.map(b => b.id === editingBooking.id ? { ...b, ...newData } : b));
        messageApi.success("تم تعديل الحجز ✓");
      } else {
        setBookings(prev => [...prev, { id: Date.now(), ...newData }]);
        setSelectedDate(date);
        messageApi.success(`تم إضافة الحجز بتاريخ ${date.format("DD/MM/YYYY")} ✓`);
      }
      setIsModalOpen(false);
    });
  }

  function handleDelete(id) {
    setBookings(prev => prev.filter(b => b.id !== id));
    setDetailBooking(null);
    messageApi.success("تم حذف الحجز");
  }

  function handleStatusChange(id, status) {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    setDetailBooking(prev => prev ? { ...prev, status } : prev);
    messageApi.success("تم تحديث الحالة");
  }

  // ── قيمة team2 في الفورم لمنع اختيار نفس team1 ──
  const watchTeam1 = Form.useWatch("team1", form);

  return (
    <>
      {ctx}
      <style>{`.bslot:hover{filter:brightness(.94);transform:scaleY(1.06);z-index:3;}`}</style>

      {/* ─── الهيدر ─── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <div>
          <Title level={4} style={{ margin: 0, color: "#1e293b" }}>الحجوزات</Title>
          <Text style={{ color: "#94a3b8", fontSize: 13 }}>جدول حجوزات الملعب اليومية</Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}
          style={{ borderRadius: 10, background: "linear-gradient(135deg,#4f7df3,#7c5cbf)", border: "none", height: 38, paddingInline: 18, fontWeight: 600, boxShadow: "0 4px 12px rgba(79,125,243,.3)" }}>
          حجز جديد
        </Button>
      </div>

      {/* ─── إحصائيات ─── */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        {[
          { label: "إجمالي الحجوزات", value: stats.total,     suffix: "حجز", color: "#4f7df3", bg: "#eef2ff", icon: <CalendarOutlined /> },
          { label: "الإيرادات",        value: `${(stats.revenue/1000).toFixed(0)}k`, suffix: "د.ع", color: "#10b981", bg: "#ecfdf5", icon: <DollarOutlined /> },
          { label: "مؤكدة",            value: stats.confirmed, suffix: "حجز", color: "#4f7df3", bg: "#eef2ff", icon: <CheckOutlined /> },
          { label: "ملغية",            value: stats.cancelled, suffix: "حجز", color: "#ef4444", bg: "#fff1f0", icon: <SwapOutlined /> },
        ].map((s, i) => (
          <div key={i} style={{ flex: "1 1 140px", minWidth: 130, background: "#fff", borderRadius: 12, padding: "12px 14px", display: "flex", alignItems: "center", gap: 10, boxShadow: "0 2px 8px rgba(0,0,0,.05)" }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", color: s.color, fontSize: 17, flexShrink: 0 }}>{s.icon}</div>
            <div style={{ minWidth: 0 }}>
              <Text style={{ color: "#94a3b8", fontSize: 11, display: "block", whiteSpace: "nowrap" }}>{s.label}</Text>
              <Text strong style={{ fontSize: 19, color: "#1e293b", lineHeight: 1.2, display: "block" }}>
                {s.value}<span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 400, marginRight: 3 }}>{s.suffix}</span>
              </Text>
            </div>
          </div>
        ))}
      </div>

      {/* ─── منتقي التاريخ ─── */}
      <div style={{ background: "#fff", borderRadius: 14, padding: "14px 20px", marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 2px 10px rgba(0,0,0,.06)", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Button type="text" icon={<RightOutlined />} onClick={() => setSelectedDate(d => d.subtract(1, "day"))} style={{ borderRadius: 8 }} />
          <div style={{ textAlign: "center" }}>
            <Text strong style={{ fontSize: 17, color: "#1e293b" }}>{selectedDate.format("dddd")}</Text>
            <Text style={{ display: "block", color: "#64748b", fontSize: 13 }}>{selectedDate.format("DD / MM / YYYY")}</Text>
            {isToday && <Tag style={{ marginTop: 4, background: "#eef2ff", color: "#4f7df3", border: "none", borderRadius: 20, fontSize: 11 }}>اليوم</Tag>}
          </div>
          <Button type="text" icon={<LeftOutlined />} onClick={() => setSelectedDate(d => d.add(1, "day"))} style={{ borderRadius: 8 }} />
        </div>
        <DatePicker value={selectedDate} onChange={(d) => d && setSelectedDate(d)} format="DD/MM/YYYY" allowClear={false} style={{ borderRadius: 10, width: 160 }} placeholder="اختر تاريخاً" />
      </div>

      <Row gutter={[16, 16]}>
        {/* ─── Timeline + القائمة ─── */}
        <Col xs={24} lg={17}>
          <div style={{ background: "#fff", borderRadius: 14, padding: "16px 0", boxShadow: "0 2px 10px rgba(0,0,0,.06)", overflow: "hidden" }}>
            <Text strong style={{ display: "block", padding: "0 20px 12px", color: "#1e293b", fontSize: 14 }}>
              <ClockCircleOutlined style={{ marginLeft: 6, color: "#4f7df3" }} />جدول اليوم
            </Text>

            <div style={{ overflowX: "auto" }}>
              <div style={{ minWidth: 640, padding: "0 20px 12px" }}>
                {/* رأس الساعات */}
                <div style={{ display: "flex", marginBottom: 4 }}>
                  {HOURS.map(h => (
                    <div key={h} style={{ flex: 1, textAlign: "center" }}>
                      <Text style={{ fontSize: 11, color: "#94a3b8" }}>
                        {h < 12 ? `${h}ص` : h === 12 ? "12م" : `${h - 12}م`}
                      </Text>
                    </div>
                  ))}
                </div>

                {/* شريط الـ Timeline */}
                <div style={{ position: "relative", height: 56 }}>
                  <div style={{ position: "absolute", inset: 0, display: "flex", borderRadius: 10, overflow: "hidden" }}>
                    {HOURS.map((h, i) => (
                      <div key={h} style={{ flex: 1, borderRight: i < HOURS.length - 1 ? "1px solid #f1f5f9" : "none", background: isToday && h < now.hour() ? "#f8fafc" : "#fff" }} />
                    ))}
                  </div>

                  {/* خط الوقت الحالي */}
                  {isToday && (() => {
                    const frac = now.hour() + now.minute() / 60;
                    if (frac < HOUR_START || frac > HOUR_END) return null;
                    const pos = ((frac - HOUR_START) / (HOUR_END - HOUR_START)) * 100;
                    return (
                      <div style={{ position: "absolute", right: `${pos}%`, top: 0, bottom: 0, width: 2, background: "#ef4444", zIndex: 5 }}>
                        <div style={{ position: "absolute", top: -5, right: -5, width: 12, height: 12, borderRadius: "50%", background: "#ef4444" }} />
                      </div>
                    );
                  })()}

                  {dayBookings.map(b => (
                    <BookingSlot key={b.id} booking={b} isSelected={detailBooking?.id === b.id} onClick={setDetailBooking} />
                  ))}
                </div>
              </div>
            </div>

            <Divider style={{ margin: "4px 0 12px" }} />

            {/* قائمة الحجوزات */}
            <div style={{ padding: "0 20px" }}>
              {dayBookings.length === 0 ? (
                <Empty description={<Text style={{ color: "#94a3b8" }}>لا توجد حجوزات لهذا اليوم</Text>} style={{ padding: "24px 0" }}>
                  <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}
                    style={{ borderRadius: 10, background: "linear-gradient(135deg,#4f7df3,#7c5cbf)", border: "none" }}>
                    أضف حجزاً لهذا اليوم
                  </Button>
                </Empty>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {dayBookings.map((b, i) => {
                    const s = STATUS_MAP[b.status] ?? STATUS_MAP.confirmed;
                    const isActive = detailBooking?.id === b.id;
                    return (
                      <div key={b.id} onClick={() => setDetailBooking(isActive ? null : b)}
                        style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: 12, background: isActive ? s.bg : "#f8fafc", border: `1.5px solid ${isActive ? s.color : "transparent"}`, cursor: "pointer", transition: "all .2s", flexWrap: "wrap" }}>
                        <Text style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600, minWidth: 18 }}>{i + 1}</Text>

                        {/* الفريقان */}
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 180 }}>
                          <Avatar size={32} style={{ background: s.color, fontWeight: 700, flexShrink: 0 }}>{b.team1?.[0]}</Avatar>
                          <Text strong style={{ fontSize: 13, color: "#1e293b" }}>{b.team1}</Text>
                          <div style={{ padding: "2px 8px", background: "#f1f5f9", borderRadius: 20, fontSize: 11, color: "#64748b", fontWeight: 600 }}>ضد</div>
                          <Text strong style={{ fontSize: 13, color: "#1e293b" }}>{b.team2}</Text>
                          <Avatar size={32} style={{ background: "#7c5cbf", fontWeight: 700, flexShrink: 0 }}>{b.team2?.[0]}</Avatar>
                        </div>

                        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                          <Text style={{ color: "#64748b", fontSize: 12 }}><ClockCircleOutlined style={{ marginLeft: 3 }} />{fmtTime(b.startTime)} – {fmtTime(b.endTime)}</Text>
                          <Text strong style={{ color: "#10b981", fontSize: 13 }}>{b.totalPrice.toLocaleString("ar-IQ")} د.ع</Text>
                          <Tag style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}`, borderRadius: 20, fontSize: 12 }}>{s.label}</Tag>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </Col>

        {/* ─── بانل التفاصيل ─── */}
        <Col xs={24} lg={7}>
          <div style={{ position: "sticky", top: 80 }}>
            {detailBooking ? (() => {
              const s = STATUS_MAP[detailBooking.status] ?? STATUS_MAP.confirmed;
              return (
                <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 10px rgba(0,0,0,.06)" }}>
                  {/* الفريقان */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <Avatar size={44} style={{ background: "#4f7df3", fontSize: 18, fontWeight: 700 }}>{detailBooking.team1?.[0]}</Avatar>
                      <Text strong style={{ fontSize: 13, color: "#1e293b" }}>{detailBooking.team1}</Text>
                    </div>
                    <div style={{ padding: "4px 12px", background: "#f1f5f9", borderRadius: 20, fontSize: 13, color: "#64748b", fontWeight: 700 }}>ضد</div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <Avatar size={44} style={{ background: "#7c5cbf", fontSize: 18, fontWeight: 700 }}>{detailBooking.team2?.[0]}</Avatar>
                      <Text strong style={{ fontSize: 13, color: "#1e293b" }}>{detailBooking.team2}</Text>
                    </div>
                  </div>

                  <Tag style={{ display: "block", textAlign: "center", marginBottom: 12, background: s.bg, color: s.color, border: "none", borderRadius: 20, fontSize: 12 }}>{s.label}</Tag>
                  <Divider style={{ margin: "10px 0" }} />

                  {[
                    { icon: <CalendarOutlined />,    label: "التاريخ", value: dayjs(detailBooking.startTime).format("DD/MM/YYYY") },
                    { icon: <ClockCircleOutlined />, label: "الوقت",   value: `${fmtTime(detailBooking.startTime)} – ${fmtTime(detailBooking.endTime)}` },
                    { icon: <PhoneOutlined />,       label: "الهاتف",  value: detailBooking.phone },
                    { icon: <DollarOutlined />,      label: "السعر",   value: `${detailBooking.totalPrice.toLocaleString("ar-IQ")} د.ع` },
                  ].map((row, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", color: "#4f7df3", flexShrink: 0 }}>{row.icon}</div>
                      <div>
                        <Text style={{ color: "#94a3b8", fontSize: 11, display: "block" }}>{row.label}</Text>
                        <Text strong style={{ fontSize: 13, color: "#1e293b" }}>{row.value}</Text>
                      </div>
                    </div>
                  ))}

                  {detailBooking.note && (
                    <div style={{ background: "#fffbeb", borderRadius: 8, padding: "9px 12px", marginBottom: 12, border: "1px solid #fde68a" }}>
                      <Text style={{ color: "#92400e", fontSize: 12 }}>📝 {detailBooking.note}</Text>
                    </div>
                  )}

                  <Divider style={{ margin: "10px 0" }} />
                  <Text style={{ color: "#64748b", fontSize: 12, display: "block", marginBottom: 8 }}>تغيير الحالة:</Text>
                  <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
                    {Object.entries(STATUS_MAP).map(([key, sv]) => (
                      <Button key={key} size="small" onClick={() => handleStatusChange(detailBooking.id, key)}
                        style={{ borderRadius: 20, border: `1.5px solid ${detailBooking.status === key ? sv.color : "#e8eaf0"}`, background: detailBooking.status === key ? sv.bg : "#fff", color: detailBooking.status === key ? sv.color : "#64748b", fontWeight: detailBooking.status === key ? 700 : 400, fontSize: 12 }}>
                        {sv.label}
                      </Button>
                    ))}
                  </div>

                  <div style={{ display: "flex", gap: 8 }}>
                    <Button block icon={<EditOutlined />} onClick={() => handleEdit(detailBooking)}
                      style={{ borderRadius: 10, borderColor: "#4f7df3", color: "#4f7df3", flex: 1 }}>تعديل</Button>
                    <Popconfirm title="حذف الحجز" description="هل أنت متأكد؟" okText="حذف" cancelText="إلغاء" okButtonProps={{ danger: true }} onConfirm={() => handleDelete(detailBooking.id)}>
                      <Button danger block icon={<DeleteOutlined />} style={{ borderRadius: 10, flex: 1 }}>حذف</Button>
                    </Popconfirm>
                  </div>
                </div>
              );
            })() : (
              <div style={{ background: "#fff", borderRadius: 14, padding: 32, boxShadow: "0 2px 10px rgba(0,0,0,.06)", textAlign: "center" }}>
                <CalendarOutlined style={{ fontSize: 40, color: "#c7d9ff", marginBottom: 12 }} />
                <Text style={{ color: "#94a3b8", fontSize: 14, display: "block" }}>اضغط على أي حجز لعرض تفاصيله</Text>
              </div>
            )}
          </div>
        </Col>
      </Row>

      {/* ─── Modal الإضافة / التعديل ─── */}
      <Modal
        title={<span style={{ fontWeight: 700, color: "#1e293b" }}>{editingBooking ? "تعديل الحجز" : "إضافة حجز جديد"}</span>}
        open={isModalOpen}
        onOk={handleSave}
        onCancel={() => { setIsModalOpen(false); form.resetFields(); }}
        okText={editingBooking ? "حفظ التعديلات" : "إضافة الحجز"}
        cancelText="إلغاء"
        okButtonProps={{ style: { background: "linear-gradient(135deg,#4f7df3,#7c5cbf)", border: "none", borderRadius: 8, fontWeight: 600 } }}
        cancelButtonProps={{ style: { borderRadius: 8 } }}
        centered width={500} destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 8 }} requiredMark={false}>

          {/* تاريخ الحجز */}
          <Form.Item name="bookingDate" label={<Text strong>📅 تاريخ الحجز</Text>} rules={[{ required: true, message: "اختر تاريخ الحجز" }]}>
            <DatePicker format="dddd، DD/MM/YYYY" style={{ width: "100%", borderRadius: 10, height: 42 }} allowClear={false}
              disabledDate={(d) => d && d.isBefore(dayjs().startOf("day"))} showToday />
          </Form.Item>

          {/* وقت البدء والانتهاء */}
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="startTime" label={<Text strong>وقت البدء</Text>} rules={[{ required: true, message: "اختر وقت البدء" }]}>
                <TimePicker format="h:mm a" style={{ width: "100%", borderRadius: 8 }} minuteStep={30} needConfirm={false} placeholder="من" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="endTime" label={<Text strong>وقت الانتهاء</Text>} rules={[{ required: true, message: "اختر وقت الانتهاء" }]}>
                <TimePicker format="h:mm a" style={{ width: "100%", borderRadius: 8 }} minuteStep={30} needConfirm={false} placeholder="إلى" />
              </Form.Item>
            </Col>
          </Row>

          {/* الفريقان */}
          <div style={{ background: "#f8fafc", borderRadius: 10, padding: "12px 14px", marginBottom: 16, border: "1px solid #e8eaf0" }}>
            <Text style={{ color: "#64748b", fontSize: 12, display: "block", marginBottom: 10 }}>⚽ المتبارون</Text>
            <Row gutter={12}>
              <Col span={11}>
                <Form.Item name="team1" label={<Text strong style={{ fontSize: 12 }}>الفريق الأول</Text>} rules={[{ required: true, message: "اختر الفريق الأول" }]} style={{ marginBottom: 0 }}>
                  <Select placeholder="الفريق الأول" showSearch optionFilterProp="label" style={{ borderRadius: 8 }} options={teamOptions} />
                </Form.Item>
              </Col>
              <Col span={2} style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 2 }}>
                <Text style={{ color: "#94a3b8", fontWeight: 700 }}>ضد</Text>
              </Col>
              <Col span={11}>
                <Form.Item name="team2" label={<Text strong style={{ fontSize: 12 }}>الفريق الثاني</Text>} rules={[{ required: true, message: "اختر الفريق الثاني" }]} style={{ marginBottom: 0 }}>
                  <Select placeholder="الفريق الثاني" showSearch optionFilterProp="label" style={{ borderRadius: 8 }}
                    options={teamOptions.filter(t => t.value !== watchTeam1)} />
                </Form.Item>
              </Col>
            </Row>
          </div>

          {/* رقم الهاتف والسعر والحالة */}
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="phone" label={<Text strong>رقم الهاتف</Text>}>
                <Input prefix={<PhoneOutlined style={{ color: "#94a3b8" }} />} placeholder="07700000000" style={{ borderRadius: 8 }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="totalPrice" label={<Text strong>السعر (د.ع)</Text>}>
                <Input type="number" prefix={<DollarOutlined style={{ color: "#94a3b8" }} />} style={{ borderRadius: 8 }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="status" label={<Text strong>الحالة</Text>}>
            <Select style={{ borderRadius: 8 }}>
              <Select.Option value="confirmed">مؤكد</Select.Option>
              <Select.Option value="completed">منتهي</Select.Option>
              <Select.Option value="cancelled">ملغي</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="note" label={<Text strong>ملاحظة</Text>}>
            <Input.TextArea rows={2} placeholder="مثال: مباراة نهائية / تدريب..." style={{ borderRadius: 8 }} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
