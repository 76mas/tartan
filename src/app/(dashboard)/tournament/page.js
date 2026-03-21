"use client";
import { useState, useEffect } from "react";
import { Typography, Button, Modal, Form, Input, Select, Tag, Popconfirm, message, Radio, Empty } from "antd";
import { PlusOutlined, TrophyOutlined, TeamOutlined, CalendarOutlined, DeleteOutlined, EyeOutlined, UnorderedListOutlined } from "@ant-design/icons";
import Link from "next/link";
import { getTournaments, createTournament, deleteTournament } from "@/lib/tournamentStore";
import { teams as allTeams } from "@/lib/fakedata";

const { Title, Text } = Typography;

const STATUS = {
  active:    { label: "جارية",   color: "#4f7df3", bg: "#eef2ff" },
  completed: { label: "منتهية",  color: "#10b981", bg: "#ecfdf5" },
  upcoming:  { label: "قادمة",   color: "#f59e0b", bg: "#fffbeb" },
};

function progress(t) {
  const total  = t.rounds.flatMap(r => r.matches).length;
  const done   = t.rounds.flatMap(r => r.matches).filter(m => m.winner).length;
  return total ? Math.round((done / total) * 100) : 0;
}

export default function TournamentPage() {
  const [list, setList]       = useState([]);
  const [open, setOpen]       = useState(false);
  const [form]                = Form.useForm();
  const [messageApi, ctx]     = message.useMessage();
  const teamCount             = Form.useWatch("teamsCount", form) ?? 8;

  useEffect(() => { setList(getTournaments()); }, []);

  function handleCreate(vals) {
    if (vals.teams?.length !== vals.teamsCount) {
      messageApi.warning(`يجب اختيار ${vals.teamsCount} فريق بالضبط`); return;
    }
    createTournament(vals.name, vals.teams);
    setList(getTournaments());
    setOpen(false); form.resetFields();
    messageApi.success("تم إنشاء البطولة ✓");
  }

  function handleDelete(id) {
    deleteTournament(id);
    setList(getTournaments());
    messageApi.success("تم حذف البطولة");
  }

  return (
    <>
      {ctx}
      {/* هيدر */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20, flexWrap:"wrap", gap:12 }}>
        <div>
          <Title level={4} style={{ margin:0, color:"#1e293b" }}>البطولات</Title>
          <Text style={{ color:"#94a3b8", fontSize:13 }}>إدارة بطولات الملعب وخرائطها</Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}
          style={{ borderRadius:10, background:"linear-gradient(135deg,#4f7df3,#7c5cbf)", border:"none", height:38, paddingInline:18, fontWeight:600, boxShadow:"0 4px 12px rgba(79,125,243,.3)" }}>
          بطولة جديدة
        </Button>
      </div>

      {/* الشبكة */}
      {list.length === 0 ? (
        <Empty description={<Text style={{ color:"#94a3b8" }}>لا توجد بطولات بعد</Text>} style={{ marginTop:80 }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}
            style={{ borderRadius:10, background:"linear-gradient(135deg,#4f7df3,#7c5cbf)", border:"none" }}>أنشئ أول بطولة</Button>
        </Empty>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:16 }}>
          {list.map(t => {
            const s   = STATUS[t.status] ?? STATUS.active;
            const pct = progress(t);
            const champion = t.rounds[t.rounds.length-1]?.matches[0]?.winner;
            return (
              <div key={t.id} style={{ background:"#fff", borderRadius:14, overflow:"hidden", boxShadow:"0 2px 10px rgba(0,0,0,.06)", display:"flex", flexDirection:"column" }}>
                {/* شريط ملون علوي */}
                <div style={{ height:4, background:`linear-gradient(90deg,#4f7df3,#7c5cbf)` }} />

                <div style={{ padding:18, flex:1 }}>
                  <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:12 }}>
                    <div>
                      <Text strong style={{ fontSize:15, color:"#1e293b" }}>{t.name}</Text>
                      <br/>
                      <Tag style={{ marginTop:4, background:s.bg, color:s.color, border:"none", borderRadius:20, fontSize:11 }}>{s.label}</Tag>
                    </div>
                    <div style={{ width:40, height:40, borderRadius:10, background:"#eef2ff", display:"flex", alignItems:"center", justifyContent:"center", color:"#4f7df3", fontSize:20 }}>
                      <TrophyOutlined />
                    </div>
                  </div>

                  <div style={{ display:"flex", gap:16, marginBottom:14 }}>
                    <Text style={{ color:"#64748b", fontSize:12 }}><TeamOutlined style={{ marginLeft:4 }}/>{t.teamsCount} فريق</Text>
                    <Text style={{ color:"#64748b", fontSize:12 }}><UnorderedListOutlined style={{ marginLeft:4 }}/>{t.rounds.length} أدوار</Text>
                  </div>

                  {/* شريط التقدم */}
                  <div style={{ marginBottom:10 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                      <Text style={{ color:"#94a3b8", fontSize:11 }}>التقدم</Text>
                      <Text style={{ color:"#4f7df3", fontSize:11, fontWeight:600 }}>{pct}%</Text>
                    </div>
                    <div style={{ height:6, background:"#f1f5f9", borderRadius:99 }}>
                      <div style={{ height:"100%", width:`${pct}%`, background:"linear-gradient(90deg,#4f7df3,#7c5cbf)", borderRadius:99, transition:"width .4s" }} />
                    </div>
                  </div>

                  {champion && (
                    <div style={{ background:"#fffbeb", borderRadius:8, padding:"8px 12px", border:"1px solid #fde68a", marginBottom:10 }}>
                      <Text style={{ color:"#92400e", fontSize:12 }}>🏆 البطل: <strong>{champion}</strong></Text>
                    </div>
                  )}
                </div>

                {/* أزرار */}
                <div style={{ display:"flex", borderTop:"1px solid #f1f5f9" }}>
                  <Link href={`/tournament/${t.id}`} style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:6, padding:"12px 0", color:"#4f7df3", fontWeight:600, fontSize:13, textDecoration:"none" }}>
                    <EyeOutlined /> عرض الخارطة
                  </Link>
                  <Popconfirm title="حذف البطولة؟" okText="حذف" cancelText="إلغاء" okButtonProps={{ danger:true }} onConfirm={() => handleDelete(t.id)}>
                    <button style={{ flex:"0 0 44px", display:"flex", alignItems:"center", justifyContent:"center", border:"none", borderRight:"1px solid #f1f5f9", background:"transparent", cursor:"pointer", color:"#ef4444", fontSize:15 }}>
                      <DeleteOutlined />
                    </button>
                  </Popconfirm>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal الإنشاء */}
      <Modal title={<Text strong style={{ color:"#1e293b" }}>إنشاء بطولة جديدة</Text>}
        open={open} onOk={() => form.submit()} onCancel={() => { setOpen(false); form.resetFields(); }}
        okText="إنشاء البطولة" cancelText="إلغاء"
        okButtonProps={{ style:{ background:"linear-gradient(135deg,#4f7df3,#7c5cbf)", border:"none", borderRadius:8, fontWeight:600 } }}
        cancelButtonProps={{ style:{ borderRadius:8 } }} centered width={480} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={handleCreate} style={{ marginTop:12 }} requiredMark={false}>
          <Form.Item name="name" label={<Text strong>اسم البطولة</Text>} rules={[{ required:true, message:"أدخل اسم البطولة" }]}>
            <Input placeholder="مثال: بطولة الربيع 2026" style={{ borderRadius:8 }} />
          </Form.Item>
          <Form.Item name="teamsCount" label={<Text strong>عدد الفرق</Text>} initialValue={8}>
            <Radio.Group buttonStyle="solid">
              <Radio.Button value={8}>8 فرق</Radio.Button>
              <Radio.Button value={16}>16 فريق</Radio.Button>
            </Radio.Group>
          </Form.Item>
          <Form.Item name="teams" label={<Text strong>اختر الفرق ({teamCount})</Text>} extra={<Text style={{ color:"#94a3b8", fontSize:12 }}>يجب اختيار {teamCount} فريق</Text>}>
            <Select mode="multiple" placeholder="اختر الفرق..." showSearch optionFilterProp="label" maxCount={teamCount} style={{ borderRadius:8 }}
              options={allTeams.map(t => ({ value: t.name, label: t.name }))} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
