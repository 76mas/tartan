"use client";
import { useState, useEffect } from "react";
import {
  Typography, Button, Modal, Form, Input, Select, Tag,
  Popconfirm, message, Radio, Empty,
  Skeleton, Row, Col
} from "antd";
import {
  PlusOutlined, TrophyOutlined, TeamOutlined, DeleteOutlined,
  EyeOutlined, UnorderedListOutlined, EditOutlined,
} from "@ant-design/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getTournamentsAction, createTournamentAction, deleteTournamentAction,
} from "./action";
import { getTeamsAction } from "../teams/action";

const { Title, Text } = Typography;

const STATUS = {
  draft:     { label: "مسودة",  color: "#f59e0b", bg: "#fffbeb" },
  active:    { label: "جارية",  color: "#4f7df3", bg: "#eef2ff" },
  completed: { label: "منتهية", color: "#10b981", bg: "#ecfdf5" },
};

function progress(t) {
  if (t.status === "draft") return 0;
  const total = t.rounds.flatMap(r => r.matches).length;
  const done  = t.rounds.flatMap(r => r.matches).filter(m => m.winner).length;
  return total ? Math.round((done / total) * 100) : 0;
}

export default function TournamentPage() {
  const router = useRouter();
  const [list, setList]       = useState([]);
  const [teams, setTeams]     = useState([]);
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form]                = Form.useForm();
  const [messageApi, ctx]     = message.useMessage();
  const [placement, setPlacement] = useState("random");

  const teamCount  = Form.useWatch("teamsCount", form) ?? 8;
  const watchTeams = Form.useWatch("teams", form) ?? [];

  useEffect(() => { 
    fetchData(true); 
  }, []);

  const fetchData = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    const [tRes, teamsRes] = await Promise.all([
        getTournamentsAction(),
        getTeamsAction()
    ]);
    if (tRes.success) setList(tRes.data);
    if (teamsRes.success) setTeams(teamsRes.data);
    if (showLoading) setLoading(false);
  };

  function resetModal() {
    setOpen(false); form.resetFields(); setPlacement("random");
  }

  const handleCreate = async (vals) => {
    if (!vals.teams || vals.teams.length !== vals.teamsCount) {
      messageApi.warning(`يجب اختيار ${vals.teamsCount} فريق بالضبط`); return;
    }
    setIsSaving(true);
    messageApi.loading({ content: "جاري إنشاء البطولة...", key: "create" });
    const res = await createTournamentAction({
        name: vals.name,
        teamsCount: vals.teamsCount,
        teams: vals.teams,
        shuffle: placement === "random",
        status: placement === "random" ? "active" : "draft"
    });

    if (res.success) {
        messageApi.success({ content: "تم إنشاء البطولة بنجاح", key: "create" });
        resetModal();
        router.push(`/tournament/${res.data.id}`);
    } else {
        messageApi.error({ content: res.error, key: "create" });
    }
    setIsSaving(false);
  };

  const handleDelete = async (id) => {
    const res = await deleteTournamentAction(id);
    if (res.success) {
        messageApi.success("تم حذف البطولة");
        fetchData();
    } else {
        messageApi.error(res.error);
    }
  };

  return (
    <>
      {ctx}

      {/* هيدر */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <div>
          <Title level={4} style={{ margin: 0, color: "#1e293b" }}>البطولات</Title>
          <Text style={{ color: "#94a3b8", fontSize: 13 }}>إدارة بطولات الملعب وخرائطها</Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}
          style={{ borderRadius: 10, background: "linear-gradient(135deg,#4f7df3,#7c5cbf)", border: "none", height: 38, paddingInline: 18, fontWeight: 600, boxShadow: "0 4px 12px rgba(79,125,243,.3)" }}>
          بطولة جديدة
        </Button>
      </div>

      {/* الشبكة */}
      {loading ? (
        <Row gutter={[16, 16]}>
          {[...Array(4)].map((_, i) => (
            <Col xs={12} sm={12} md={8} lg={6} xl={4} key={i}>
              <div style={{ background: "#fff", borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,.06)", padding: 18 }}>
                <Skeleton active title={{ width: '60%' }} paragraph={{ rows: 3 }} />
              </div>
            </Col>
          ))}
        </Row>
      ) : list.length === 0 ? (
        <Empty description={<Text style={{ color: "#94a3b8" }}>لا توجد بطولات بعد</Text>} style={{ marginTop: 80 }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}
            style={{ borderRadius: 10, background: "linear-gradient(135deg,#4f7df3,#7c5cbf)", border: "none" }}>
            أنشئ أول بطولة
          </Button>
        </Empty>
      ) : (
        <Row gutter={[16, 16]}>
          {list.map(t => {
            const s   = STATUS[t.status] ?? STATUS.active;
            const pct = progress(t);
            const champion = t.rounds[t.rounds.length - 1]?.matches[0]?.winner;
            const isDraft = t.status === "draft";
            // عدد الفرق التي تم توزيعها في الدور الأول
            const assigned = isDraft
              ? t.rounds[0].matches.flatMap(m => [m.team1, m.team2]).filter(Boolean).length
              : null;

            return (
              <Col xs={12} sm={12} md={8} lg={6} xl={4} key={t.id}>
                <div style={{ background: "#fff", borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,.06)", display: "flex", flexDirection: "column", height: "100%" }}>
                  <div style={{ height: 4, background: isDraft ? "linear-gradient(90deg,#f59e0b,#ef4444)" : "linear-gradient(90deg,#4f7df3,#7c5cbf)" }} />

                  <div style={{ padding: 16, flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Text strong style={{ fontSize: 14, color: "#1e293b", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.name}</Text>
                        <Tag style={{ marginTop: 4, background: s.bg, color: s.color, border: "none", borderRadius: 20, fontSize: 10 }}>{s.label}</Tag>
                      </div>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: isDraft ? "#fffbeb" : "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center", color: isDraft ? "#f59e0b" : "#4f7df3", fontSize: 16, flexShrink: 0, marginLeft: 8 }}>
                        {isDraft ? <EditOutlined /> : <TrophyOutlined />}
                      </div>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 12 }}>
                      <Text style={{ color: "#64748b", fontSize: 11 }}><TeamOutlined style={{ marginLeft: 4 }} />{t.teamsCount} فريق</Text>
                      <Text style={{ color: "#64748b", fontSize: 11 }}><UnorderedListOutlined style={{ marginLeft: 4 }} />{t.rounds.length} أدوار</Text>
                    </div>

                    {isDraft ? (
                      <div style={{ background: "#fffbeb", borderRadius: 8, padding: "6px 10px", border: "1px solid #fde68a", marginBottom: 10 }}>
                        <Text style={{ color: "#92400e", fontSize: 10, display: "block" }}>
                          ✋ {assigned}/{t.teamsCount} فريق
                        </Text>
                      </div>
                    ) : (
                      <div style={{ marginBottom: 10 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                          <Text style={{ color: "#94a3b8", fontSize: 10 }}>التقدم</Text>
                          <Text style={{ color: "#4f7df3", fontSize: 10, fontWeight: 600 }}>{pct}%</Text>
                        </div>
                        <div style={{ height: 5, background: "#f1f5f9", borderRadius: 99 }}>
                          <div style={{ height: "100%", width: `${pct}%`, background: "linear-gradient(90deg,#4f7df3,#7c5cbf)", borderRadius: 99, transition: "width .4s" }} />
                        </div>
                      </div>
                    )}

                    {champion && (
                      <div style={{ background: "#fffbeb", borderRadius: 8, padding: "6px 10px", border: "1px solid #fde68a", marginBottom: 10 }}>
                        <Text ellipsis style={{ color: "#92400e", fontSize: 10, display: "block" }}>🏆: <strong>{champion}</strong></Text>
                      </div>
                    )}
                  </div>

                  <div style={{ display: "flex", borderTop: "1px solid #f1f5f9" }}>
                    <Link href={`/tournament/${t.id}`} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, padding: "10px 0", color: isDraft ? "#f59e0b" : "#4f7df3", fontWeight: 600, fontSize: 12, textDecoration: "none", minWidth: 0 }}>
                      {isDraft ? "وزّع" : "الخارطة"}
                    </Link>
                    <Popconfirm title="حذف؟" okText="حذف" cancelText="لا" okButtonProps={{ danger: true }} onConfirm={() => handleDelete(t.id)}>
                      <button style={{ flex: "0 0 40px", display: "flex", alignItems: "center", justifyContent: "center", border: "none", borderRight: "1px solid #f1f5f9", background: "transparent", cursor: "pointer", color: "#ef4444", fontSize: 14 }}>
                        <DeleteOutlined />
                      </button>
                    </Popconfirm>
                  </div>
                </div>
              </Col>
            );
          })}
        </Row>
      )}

      {/* ─── Modal الإنشاء ─── */}
      <Modal
        title={<Text strong style={{ color: "#1e293b" }}>إنشاء بطولة جديدة</Text>}
        open={open} onOk={() => form.submit()} onCancel={resetModal}
        confirmLoading={isSaving}
        okText="إنشاء البطولة" cancelText="إلغاء"
        okButtonProps={{ style: { background: "linear-gradient(135deg,#4f7df3,#7c5cbf)", border: "none", borderRadius: 8, fontWeight: 600 } }}
        cancelButtonProps={{ style: { borderRadius: 8 } }}
        centered width={480} destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleCreate} style={{ marginTop: 12 }} requiredMark={false}>

          <Form.Item name="name" label={<Text strong>اسم البطولة</Text>} rules={[{ required: true, message: "أدخل اسم البطولة" }]}>
            <Input placeholder="مثال: بطولة الربيع 2026" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item name="teamsCount" label={<Text strong>عدد الفرق</Text>} initialValue={8}>
            <Radio.Group buttonStyle="solid" onChange={() => form.setFieldValue("teams", [])}>
              <Radio.Button value={8}>8 فرق</Radio.Button>
              <Radio.Button value={16}>16 فريق</Radio.Button>
            </Radio.Group>
          </Form.Item>

          <Form.Item name="teams" label={<Text strong>اختر الفرق ({teamCount})</Text>}
            extra={<Text style={{ color: "#94a3b8", fontSize: 12 }}>اختر {teamCount} فريق بالضبط</Text>}>
            <Select mode="multiple" placeholder="اختر الفرق..." showSearch optionFilterProp="label"
              maxCount={teamCount} style={{ borderRadius: 8 }}
              options={teams.map(t => ({ value: t.id, label: t.name }))} />
          </Form.Item>

          {/* طريقة الترتيب */}
          {watchTeams.length === teamCount && (
            <Form.Item label={<Text strong>طريقة توزيع الفرق في الخارطة</Text>}>
              <div style={{ display: "flex", gap: 10 }}>
                {[
                  { val: "random", icon: "🎲", title: "عشوائي", desc: "توزيع الفرق تلقائياً" },
                  { val: "manual", icon: "✋", title: "يدوي", desc: "تحدد أنت من يلعب مع من داخل الخارطة" },
                ].map(opt => (
                  <div key={opt.val}
                    onClick={() => setPlacement(opt.val)}
                    style={{
                      flex: 1, padding: "12px 14px", borderRadius: 10, cursor: "pointer",
                      border: `2px solid ${placement === opt.val ? "#4f7df3" : "#e8eaf0"}`,
                      background: placement === opt.val ? "#eef2ff" : "#fff",
                      transition: "all .15s",
                    }}>
                    <Text style={{ fontSize: 16 }}>{opt.icon}</Text>
                    <Text strong style={{ display: "block", fontSize: 13, color: placement === opt.val ? "#4f7df3" : "#1e293b", marginTop: 2 }}>{opt.title}</Text>
                    <Text style={{ fontSize: 11, color: "#94a3b8" }}>{opt.desc}</Text>
                  </div>
                ))}
              </div>
              {placement === "manual" && (
                <div style={{ marginTop: 10, background: "#fffbeb", borderRadius: 8, padding: "8px 12px", border: "1px solid #fde68a" }}>
                  <Text style={{ color: "#92400e", fontSize: 12 }}>
                    ✏️ ستُفتح الخارطة مع خانات فارغة — اضغط على أي خانة واختر الفريق الذي تريد وضعه فيها
                  </Text>
                </div>
              )}
            </Form.Item>
          )}
        </Form>
      </Modal>
    </>
  );
}
