"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Typography,
  Button,
  Input,
  Modal,
  Form,
  Avatar,
  Tag,
  Tooltip,
  Empty,
  Popconfirm,
  message,
  Row,
  Col,
  Card,
  Badge,
  Skeleton,
  Space,
} from "antd";
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  PhoneOutlined,
  UserOutlined,
  TeamOutlined,
  TrophyOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { getTeamsAction, createTeamAction, updateTeamAction, deleteTeamAction } from "./action";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

const { Title, Text } = Typography;

// ألوان الأفاتار للتنويع
const avatarColors = [
  "linear-gradient(135deg, #4f7df3, #7c5cbf)",
  "linear-gradient(135deg, #10b981, #059669)",
  "linear-gradient(135deg, #f59e0b, #d97706)",
  "linear-gradient(135deg, #ef4444, #dc2626)",
  "linear-gradient(135deg, #8b5cf6, #7c3aed)",
  "linear-gradient(135deg, #06b6d4, #0284c7)",
  "linear-gradient(135deg, #ec4899, #db2777)",
  "linear-gradient(135deg, #14b8a6, #0d9488)",
];

function getColor(id) {
  if (!id) return avatarColors[0];
  // استخدام مجموع أكواد الحروف للمعرف النصي لتحديد اللون
  const charSum = id
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return avatarColors[charSum % avatarColors.length];
}

// ── كارت الفريق ──────────────────────────────────────────────
function TeamCard({ team, onEdit, onDelete }) {
  const [hovered, setHovered] = useState(false);
  const router = useRouter();

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "#fff",
        borderRadius: 16,
        padding: 20,
        boxShadow: hovered
          ? "0 8px 28px rgba(79,125,243,0.18)"
          : "0 2px 12px rgba(0,0,0,0.06)",
        transition: "all 0.25s ease",
        transform: hovered ? "translateY(-3px)" : "translateY(0)",
        cursor: "default",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* خط علوي ملون */}
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          left: 0,
          height: 4,
          background: getColor(team.id),
          borderRadius: "16px 16px 0 0",
        }}
      />

      {/* أزرار الإجراءات */}
      <div
        style={{
          position: "absolute",
          top: 14,
          left: 14,
          display: "flex",
          gap: 6,
          opacity: hovered ? 1 : 0,
          transition: "opacity 0.2s",
        }}
      >
        <Tooltip title="تعديل">
          <Button
            size="small"
            type="text"
            icon={<EditOutlined />}
            onClick={() => onEdit(team)}
            style={{
              background: "#f0f5ff",
              color: "#4f7df3",
              borderRadius: 6,
              border: "none",
            }}
          />
        </Tooltip>
        <Popconfirm
          title="حذف الفريق"
          description={`هل أنت متأكد من حذف فريق "${team.name}"؟`}
          okText="حذف"
          cancelText="إلغاء"
          okButtonProps={{ danger: true }}
          onConfirm={() => onDelete(team.id)}
          placement="topLeft"
        >
          <Tooltip title="حذف">
            <Button
              size="small"
              type="text"
              icon={<DeleteOutlined />}
              style={{
                background: "#fff1f0",
                color: "#ef4444",
                borderRadius: 6,
                border: "none",
              }}
            />
          </Tooltip>
        </Popconfirm>
      </div>

      {/* محتوى الكارت */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          marginTop: 8,
        }}
      >
        {/* الأفاتار */}
        <Avatar
          size={72}
          style={{
            background: getColor(team.id),
            fontSize: 26,
            fontWeight: 700,
            flexShrink: 0,
            boxShadow: `0 4px 16px rgba(0,0,0,0.15)`,
          }}
        >
          {team.name ? team.name[0] : "?"}
        </Avatar>

        {/* اسم الفريق */}
        <div style={{ textAlign: "center" }}>
          <Text
            strong
            style={{ fontSize: 16, color: "#1e293b", display: "block" }}
          >
            {team.name}
          </Text>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              marginTop: 4,
            }}
          >
            <UserOutlined style={{ color: "#94a3b8", fontSize: 12 }} />
            <Text style={{ color: "#64748b", fontSize: 13 }}>
              {team.captainName || "بدون كابتن"}
            </Text>
          </div>
        </div>

        {/* الهاتف */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "#f8fafc",
            borderRadius: 8,
            padding: "6px 12px",
            width: "100%",
            justifyContent: "center",
          }}
        >
          <PhoneOutlined style={{ color: "#4f7df3", fontSize: 13 }} />
          <Text
            style={{
              color: "#475569",
              fontSize: 13,
              fontFamily: "monospace",
              direction: "ltr",
            }}
          >
            {team.phone}
          </Text>
        </div>

        <Button
          type="primary"
          icon={<EyeOutlined />}
          onClick={() => router.push(`/teams/${team.id}`)}
          style={{
            borderRadius: 10,
            background: "linear-gradient(135deg, #4f7df3, #7c5cbf)",
            border: "none",
            height: 36,
            paddingInline: 18,
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(79,125,243,0.3)",
          }}
        >
          عرض الفريق
        </Button>
      </div>
    </div>
  );
}

// ── سكيلتون الكارت (Loading State) ───────────────────────────
function TeamCardSkeleton() {
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 16,
        padding: 20,
        boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          left: 0,
          height: 4,
          background: "#f1f5f9",
          borderRadius: "16px 16px 0 0",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          marginTop: 8,
        }}
      >
        <Skeleton.Avatar active size={72} shape="circle" />
        <div style={{ textAlign: "center", width: "100%" }}>
          <Skeleton
            active
            paragraph={{ rows: 0 }}
            title={{ width: "60%", style: { margin: "0 auto" } }}
          />
          <Skeleton
            active
            paragraph={{ rows: 0 }}
            title={{ width: "40%", style: { margin: "8px auto 0" } }}
          />
        </div>
        <Skeleton.Button
          active
          block
          style={{ height: 32, borderRadius: 8, marginTop: 8 }}
        />
        <Skeleton.Button
          active
          style={{
            height: 36,
            width: 120,
            borderRadius: 10,
            marginTop: 4,
          }}
        />
      </div>
    </div>
  );
}

// ── الصفحة الرئيسية ───────────────────────────────────────────
export default function TeamsPage() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  const router = useRouter();
  const searchParams = useSearchParams();

  // جلب البيانات عند التحميل
  useEffect(() => {
    fetchTeams(true);
    if (searchParams.get("add") === "true") {
      handleAdd();
      router.replace("/teams");
    }
  }, [searchParams]);

  const fetchTeams = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    const res = await getTeamsAction();
    if (res.success) {
      setTeams(res.data);
    } else {
      messageApi.error(res.error);
    }
    if (showLoading) setLoading(false);
  };

  // البحث
  const filtered = useMemo(
    () =>
      teams.filter(
        (t) =>
          t.name.includes(search) ||
          (t.captainName && t.captainName.includes(search)) ||
          (t.phone && t.phone.includes(search)),
      ),
    [teams, search],
  );

  // فتح Modal الإضافة
  function handleAdd() {
    setEditingTeam(null);
    form.resetFields();
    setIsModalOpen(true);
  }

  // فتح Modal التعديل
  function handleEdit(team) {
    setEditingTeam(team);
    form.setFieldsValue(team);
    setIsModalOpen(true);
  }

  // الحفظ (إضافة أو تعديل)
  async function handleSave() {
    setIsSaving(true);
    try {
      const values = await form.validateFields();

      let res;
      if (editingTeam) {
        res = await updateTeamAction(editingTeam.id, values);
      } else {
        res = await createTeamAction(values);
      }

      if (res.success) {
        messageApi.success(
          editingTeam ? "تم تعديل البيانات" : "تمت الإضافة بنجاح ✓",
        );
        setIsModalOpen(false);
        fetchTeams();
      } else {
        messageApi.error(res.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  }

  // الحذف
  async function handleDelete(id) {
    const res = await deleteTeamAction(id);
    if (res.success) {
      setTeams((prev) => prev.filter((t) => t.id !== id));
      messageApi.success("تم حذف الفريق بنجاح");
    } else {
      messageApi.error(res.error);
    }
  }

  return (
    <>
      {contextHolder}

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
            الفرق
          </Title>
          <Text style={{ color: "#94a3b8", fontSize: 13 }}>
            إجمالي الفرق المسجلة:{" "}
            <span style={{ color: "#4f7df3", fontWeight: 600 }}>
              {teams.length}
            </span>{" "}
            فريق
          </Text>
        </div>

        <div
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            flexGrow: 1,
            justifyContent: "flex-end",
            width: "100%",
            maxWidth: "100%",
          }}
        >
          <Input
            placeholder="ابحث باسم الفريق أو الكابتن..."
            prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              flex: "1 1 200px",
              maxWidth: 300,
              borderRadius: 10,
              border: "1.5px solid #e8eaf0",
            }}
            allowClear
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            style={{
              borderRadius: 10,
              background: "linear-gradient(135deg, #4f7df3, #7c5cbf)",
              border: "none",
              height: 36,
              paddingInline: 18,
              fontWeight: 600,
              boxShadow: "0 4px 12px rgba(79,125,243,0.3)",
              flexShrink: 0,
            }}
          >
            إضافة فريق
          </Button>
        </div>
      </div>

      {/* ─── إحصائية سريعة ─── */}
      <Row gutter={[12, 12]} style={{ marginBottom: 20 }}>
        {[
          {
            label: "إجمالي الفرق",
            value: teams.length,
            icon: <TeamOutlined />,
            color: "#4f7df3",
            bg: "#eef2ff",
          },
          {
            label: "نتائج البحث",
            value: filtered.length,
            icon: <SearchOutlined />,
            color: "#10b981",
            bg: "#ecfdf5",
          },
          // {
          //   label: "البطولات النشطة",
          //   value: 1,
          //   icon: <TrophyOutlined />,
          //   color: "#f59e0b",
          //   bg: "#fffbeb",
          // },
        ].map((s, i) => (
          <Col xs={12} sm={8} key={i}>
            <div
              style={{
                background: "#fff",
                borderRadius: 12,
                padding: "12px 16px",
                display: "flex",
                alignItems: "center",
                gap: 12,
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: s.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: s.color,
                  fontSize: 18,
                  flexShrink: 0,
                }}
              >
                {s.icon}
              </div>
              <div>
                <Text
                  style={{ color: "#94a3b8", fontSize: 12, display: "block" }}
                >
                  {s.label}
                </Text>
                <Text strong style={{ fontSize: 20, color: "#1e293b" }}>
                  {s.value}
                </Text>
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* ─── Grid الفرق ─── */}
      {loading ? (
        <Row gutter={[16, 16]}>
          {[...Array(6)].map((_, i) => (
            <Col xs={12} sm={12} md={8} lg={6} xl={4} key={i}>
              <TeamCardSkeleton />
            </Col>
          ))}
        </Row>
      ) : filtered.length === 0 ? (
        <Empty
          description="لا توجد فرق مطابقة للبحث"
          style={{ marginTop: 60 }}
        />
      ) : (
        <Row gutter={[16, 16]}>
          {filtered.map((team) => (
            <Col xs={12} sm={12} md={8} lg={6} xl={4} key={team.id}>
              <TeamCard
                team={team}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            </Col>
          ))}
        </Row>
      )}

      {/* ─── Modal إضافة / تعديل ─── */}
      <Modal
        title={
          <span style={{ fontWeight: 700, color: "#1e293b" }}>
            {editingTeam
              ? `تعديل فريق — ${editingTeam.name}`
              : "إضافة فريق جديد"}
          </span>
        }
        open={isModalOpen}
        confirmLoading={isSaving}
        onOk={handleSave}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        okText={editingTeam ? "حفظ التعديلات" : "إضافة"}
        cancelText="إلغاء"
        okButtonProps={{
          style: {
            background: "linear-gradient(135deg, #4f7df3, #7c5cbf)",
            border: "none",
            borderRadius: 8,
            fontWeight: 600,
          },
        }}
        cancelButtonProps={{ style: { borderRadius: 8 } }}
        centered
        width={420}
      >
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 16 }}
          requiredMark={false}
        >
          <Form.Item
            name="name"
            label={<Text strong>اسم الفريق</Text>}
            rules={[{ required: true, message: "أدخل اسم الفريق" }]}
          >
            <Input placeholder="مثال: النسور" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item
            name="captainName"
            label={<Text strong>اسم الكابتن</Text>}
            rules={[{ required: true, message: "أدخل اسم الكابتن" }]}
          >
            <Input
              placeholder="مثال: علي حسن"
              prefix={<UserOutlined style={{ color: "#94a3b8" }} />}
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item
            name="phone"
            label={<Text strong>رقم الهاتف</Text>}
            rules={[{ required: true, message: "أدخل رقم الهاتف" }]}
          >
            <Input
              placeholder="07700000000"
              prefix={<PhoneOutlined style={{ color: "#94a3b8" }} />}
              style={{ borderRadius: 8, direction: "ltr", textAlign: "right" }}
              maxLength={11}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
