"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Typography,
  Button,
  Tag,
  Tooltip,
  Modal,
  Form,
  InputNumber,
  Select,
  message,
  Skeleton,
} from "antd";
import {
  ArrowRightOutlined,
  TrophyFilled,
  TrophyOutlined,
  EditOutlined,
} from "@ant-design/icons";
import { 
    getTournamentByIdAction, 
    updateMatchResultAction, 
    assignTeamToMatchAction 
} from "../action";
import { getTeamsAction } from "../../teams/action";

const { Title, Text } = Typography;

// ── خانة فريق في وضع المسودة ──────────────────────────────────
function DraftSlot({ name, availableTeams, onSelect, color, loading, disabled }) {
  if (name) {
    return (
      <div
        style={{ height: 42, padding: "0 10px", display: "flex", alignItems: "center", gap: 8, cursor: "pointer", background: "#f8faff" }}
        onClick={() => onSelect(null)}
        title="اضغط لإعادة الاختيار"
      >
        <div style={{ width: 24, height: 24, borderRadius: 6, background: color, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
          {name[0]}
        </div>
        <Text strong style={{ fontSize: 12, color: "#1e293b" }}>{name}</Text>
      </div>
    );
  }
  return (
    <div style={{ height: 42, padding: "0 6px", display: "flex", alignItems: "center" }}>
      <Select
        placeholder="اختر فريق..."
        size="small"
        style={{ width: "100%", borderRadius: 8 }}
        showSearch
        optionFilterProp="label"
        options={availableTeams.map(tm => ({ value: tm.id, label: tm.name }))}
        onChange={(val) => onSelect(val)}
        loading={loading}
        disabled={disabled || loading}
        onClick={e => e.stopPropagation()}
      />
    </div>
  );
}

// ── بطاقة المباراة ─────────────────────────────────────────────
function MatchCard({ match, onEdit, isDraft, availableTeams, onAssign, assigningMatchId, assigningSlot }) {
  const ready = match.team1 && match.team2 && !match.winner;
  const hasResult = !!match.winner;

  // لون الفريق الفائز
  function teamStyle(name) {
    const isWinner = match.winner === name;
    const isLoser = match.winner && match.winner !== name && name;
    return {
      height: 42,
      padding: "0 10px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      background: isWinner ? "#eff6ff" : isLoser ? "#fafafa" : "transparent",
      transition: "background .15s",
      gap: 6,
    };
  }

  // النتيجة الرقمية للفريق
  function Score({ val, isWinner, isLoser }) {
    if (val === null || val === undefined) return null;
    return (
      <span
        style={{
          minWidth: 24,
          height: 22,
          borderRadius: 6,
          fontSize: 13,
          fontWeight: 700,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          background: isWinner ? "#4f7df3" : "#f1f5f9",
          color: isWinner ? "#fff" : "#64748b",
        }}
      >
        {val}
      </span>
    );
  }

  function TeamRow({ name, score, isTeam1 }) {
    const isWinner = match.winner === name;
    const isLoser = match.winner && !isWinner && !!name;
    return (
      <div style={teamStyle(name)}>
        <div
          style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}
        >
          {isWinner && (
            <TrophyFilled
              style={{ color: "#f59e0b", fontSize: 12, flexShrink: 0 }}
            />
          )}
          <Text
            style={{
              fontSize: 12,
              fontWeight: isWinner ? 700 : 400,
              color: isWinner
                ? "#4f7df3"
                : isLoser
                  ? "#94a3b8"
                  : name
                    ? "#1e293b"
                    : "#94a3b8",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: 100,
            }}
          >
            {name || "—"}
          </Text>
        </div>
        {hasResult && (
          <Score val={score} isWinner={isWinner} isLoser={isLoser} />
        )}
      </div>
    );
  }

  // وضع المسودة — خانات اختيار
  if (isDraft) {
    const isGlobalLoading = !!assigningMatchId;
    return (
      <div style={{ width: 195 }}>
        <div style={{ width: "100%", background: "#fff", borderRadius: 10, border: "1.5px dashed #cbd5e1", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,.04)" }}>
          <DraftSlot 
            name={match.team1} 
            availableTeams={availableTeams} 
            onSelect={(v) => onAssign(1, v)} 
            color="#4f7df3" 
            loading={assigningMatchId === match.id && assigningSlot === 1}
            disabled={isGlobalLoading}
          />
          <div style={{ height: 1, background: "#f1f5f9" }} />
          <DraftSlot 
            name={match.team2} 
            availableTeams={availableTeams} 
            onSelect={(v) => onAssign(2, v)} 
            color="#7c5cbf" 
            loading={assigningMatchId === match.id && assigningSlot === 2}
            disabled={isGlobalLoading}
          />
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: "relative", width: 195 }}>
      <div
        style={{
          width: "100%",
          background: "#fff",
          borderRadius: 10,
          border: `1.5px solid ${hasResult ? "#c7d9ff" : ready ? "#d1d5db" : "#f1f5f9"}`,
          overflow: "hidden",
          boxShadow: hasResult
            ? "0 2px 10px rgba(79,125,243,.1)"
            : "0 1px 6px rgba(0,0,0,.05)",
        }}
      >
        <TeamRow name={match.team1} score={match.score1} isTeam1 />
        <div style={{ height: 1, background: "#f1f5f9" }} />
        <TeamRow name={match.team2} score={match.score2} isTeam1={false} />
      </div>

      {/* زر إدخال / تعديل النتيجة */}
      {(ready || hasResult) && (
        <Tooltip title={hasResult ? "تعديل النتيجة" : "إدخال نتيجة المباراة"}>
          <button
            onClick={() => onEdit(match)}
            style={{
              position: "absolute",
              top: -8,
              left: -8,
              width: 24,
              height: 24,
              borderRadius: "50%",
              background: hasResult ? "#4f7df3" : "#fff",
              border: `1.5px solid ${hasResult ? "#4f7df3" : "#d1d5db"}`,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 11,
              color: hasResult ? "#fff" : "#64748b",
              boxShadow: "0 2px 6px rgba(0,0,0,.1)",
            }}
          >
            <EditOutlined />
          </button>
        </Tooltip>
      )}
    </div>
  );
}

// ── خطوط الوصل SVG ─────────────────────────────────────────────
function Connector({ matchCount, slotH }) {
  const W = 48,
    totalH = matchCount * slotH;
  return (
    <svg width={W} height={totalH} style={{ flexShrink: 0, display: "block" }}>
      {Array.from({ length: matchCount / 2 }, (_, i) => {
        const y1 = i * 2 * slotH + slotH / 2;
        const y2 = y1 + slotH;
        const yM = (y1 + y2) / 2;
        return (
          <g key={i} stroke="#cbd5e1" strokeWidth="1.5" fill="none">
            <polyline
              points={`0,${y1} ${W / 2},${y1} ${W / 2},${y2} 0,${y2}`}
            />
            <line x1={W / 2} y1={yM} x2={W} y2={yM} />
          </g>
        );
      })}
    </svg>
  );
}

// ── الصفحة ─────────────────────────────────────────────────────
export default function BracketPage() {
  const { id } = useParams();
  const router = useRouter();
  const [t, setT] = useState(null);
  const [allTeams, setAllTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [assigning, setAssigning] = useState({ matchId: null, slot: null });
  const [editing, setEditing] = useState(null); // المباراة المفتوحة في الـ Modal
  const [form] = Form.useForm();
  const [msg, ctx] = message.useMessage();
  const SLOT_BASE = 110;

  useEffect(() => {
    fetchTournament(true);
  }, [id]);

  const fetchTournament = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    const [res, teamsRes] = await Promise.all([
        getTournamentByIdAction(id),
        getTeamsAction()
    ]);
    if (res.success) setT(res.data);
    if (teamsRes.success) setAllTeams(teamsRes.data);
    if (showLoading) setLoading(false);
  };

  // ── فتح Modal إدخال النتيجة ──
  function openEdit(match) {
    setEditing(match);
    form.setFieldsValue({
      score1: match.score1 ?? null,
      score2: match.score2 ?? null,
    });
  }

  // ── حفظ النتيجة ──
  const handleSave = async (values) => {
    const { score1, score2 } = values;

    if (score1 === null || score2 === null) {
      msg.error("أدخل نتيجة الفريقَين");
      return;
    }
    if (score1 === score2) {
      msg.warning("النتيجة تعادل! اختر الفريق الفائز يدوياً");
      return;
    }

    const winner = score1 > score2 ? editing.team1 : editing.team2;
    setIsSaving(true);
    msg.loading({ content: "جاري حفظ النتيجة...", key: "save" });
    const res = await updateMatchResultAction(editing.id, winner, score1, score2);
    
    if (res.success) {
        msg.success({ content: `🏆 ${winner} فاز بنتيجة ${score1} - ${score2}`, key: "save" });
        setEditing(null);
        fetchTournament();
    } else {
        msg.error({ content: res.error, key: "save" });
    }
    setIsSaving(false);
  };

  // ── اختيار فائز يدوي عند التعادل ──
  const forceWinner = async (teamName) => {
    const { score1 = 0, score2 = 0 } = form.getFieldsValue();
    setIsSaving(true);
    msg.loading({ content: "جاري حفظ النتيجة...", key: "save" });
    const res = await updateMatchResultAction(editing.id, teamName, score1, score2);
    
    if (res.success) {
        msg.success({ content: `✓ ${teamName} الفائز بالتعادل`, key: "save" });
        setEditing(null);
        fetchTournament();
    } else {
        msg.error({ content: res.error, key: "save" });
    }
    setIsSaving(false);
  };

  if (loading || !t)
    return (
      <div style={{ padding: "20px 16px", direction: "rtl" }}>
        <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
          <Skeleton.Button active style={{ width: 40, height: 40, borderRadius: 8 }} />
          <div style={{ flex: 1 }}>
             <Skeleton active paragraph={{ rows: 1 }} title={{ width: "60%" }} />
          </div>
        </div>
        <div style={{ background: "#fff", borderRadius: 14, padding: "24px 16px", boxShadow: "0 2px 10px rgba(0,0,0,.06)", overflowX: "auto" }}>
          <div style={{ display: "flex", gap: 24, paddingBottom: 10 }}>
            {[...Array(4)].map((_, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                {[...Array(4 >> i)].map((__, j) => (
                  <Skeleton.Button key={j} active style={{ width: 180, height: 74, borderRadius: 10 }} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );

  const isDraft = t.status === "draft";
  const champion = t.rounds[t.rounds.length - 1].matches[0].winner;

  // الفرق المتاحة للاختيار (لم يتم تحديدها بعد في أي مباراة بالدور الأول)
  // ملاحظة: t.teams يحتوي على أسماء الفرق المختارة عند الإنشاء
  const usedTeamIds = isDraft
    ? t.rounds[0].matches.flatMap(m => [m.teamAId, m.teamBId]).filter(Boolean)
    : [];
  
  // الفرق المتاحة هي التي تنتمي للمالك وتم اختيارها لهذه البطولة ولم توزع بعد
  const availableTeams = allTeams.filter(tm => !usedTeamIds.includes(tm.id));

  const assignedCount = usedTeamIds.length;

  // ── تعيين فريق في خانة (وضع المسودة) ──
  const handleAssign = async (matchId, slot, teamId) => {
    if (teamId === null) return;

    // التحقق من عدم تكرار نفس الفريق في نفس المباراة
    const match = t.rounds[0].matches.find(m => m.id === matchId);
    const otherTeamId = slot === 1 ? match.teamBId : match.teamAId;
    
    if (teamId === otherTeamId) {
      msg.warning("لا يمكن للفريق أن يلعب ضد نفسه!");
      return;
    }

    setAssigning({ matchId, slot });
    const res = await assignTeamToMatchAction(matchId, slot, teamId);
    if (res.success) {
      msg.success("تم تعيين الفريق");
      await fetchTournament();
    } else {
      msg.error(res.error);
    }
    setAssigning({ matchId: null, slot: null });
  };

  return (
    <>
      {ctx}

      {/* ─── هيدر ─── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 20,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Button
            type="text"
            icon={<ArrowRightOutlined />}
            onClick={() => router.push("/tournament")}
            style={{ borderRadius: 8, color: "#64748b" }}
          />
          <div>
            <Title level={4} style={{ margin: 0, color: "#1e293b" }}>
              {t.name}
            </Title>
            <Text style={{ color: "#94a3b8", fontSize: 13 }}>
              {t.teamsCount} فريق • {t.rounds.length} أدوار
            </Text>
          </div>
        </div>
        {champion && (
          <div
            style={{
              background: "linear-gradient(135deg,#f59e0b,#ef4444)",
              borderRadius: 12,
              padding: "10px 20px",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <TrophyFilled style={{ color: "#fff", fontSize: 18 }} />
            <Text strong style={{ color: "#fff", fontSize: 14 }}>
              البطل: {champion}
            </Text>
          </div>
        )}
      </div>

      {/* ─── تلميح حسب الوضع ─── */}
      {!champion && (
        <div style={{ background: isDraft ? "#f0fdf4" : "#fffbeb", border: `1px solid ${isDraft ? "#bbf7d0" : "#fde68a"}`, borderRadius: 10, padding: "10px 16px", marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
          <Text style={{ color: isDraft ? "#166534" : "#92400e", fontSize: 13 }}>
            {isDraft
              ? `✋ وضع التوزيع اليدوي — اضغط على أي خانة فارغة واختر الفريق (${assignedCount}/${t.teamsCount} فريق تم توزيعه)`
              : "✏️ اضغط على زر القلم (🔵) أعلى كل مباراة جاهزة لإدخال نتيجتها — الفائز يتقدم تلقائياً للدور التالي"
            }
          </Text>
        </div>
      )}

      {/* ─── الخارطة ─── */}
      <div style={{ marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Text type="secondary" style={{ fontSize: 13 }}>اسحب لرؤية كامل الأدوار ←</Text>
        {isDraft && (
           <Tag color="orange" style={{ borderRadius: 20 }}>وضع المسودة: يرجى توزيع الفرق</Tag>
        )}
      </div>
      <div
        style={{
          background: "#fff",
          borderRadius: 14,
          padding: "24px 20px",
          boxShadow: "0 2px 10px rgba(0,0,0,.06)",
          overflowX: "auto",
          cursor: "grab",
          WebkitOverflowScrolling: "touch",
        }}
      >
        <div
          style={{
            direction: "ltr",
            display: "inline-flex",
            alignItems: "flex-start",
            gap: 0,
            minWidth: "max-content",
          }}
        >
          {t.rounds.map((round, rIdx) => {
            const slotH = SLOT_BASE * Math.pow(2, rIdx);
            const isLast = rIdx === t.rounds.length - 1;
            return (
              <div
                key={rIdx}
                style={{ display: "flex", alignItems: "flex-start" }}
              >
                {/* عمود الجولة */}
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {/* اسم الجولة */}
                  <div
                    style={{
                      width: 195,
                      textAlign: "center",
                      marginBottom: 12,
                    }}
                  >
                    <Text strong style={{ fontSize: 12, color: "#475569" }}>
                      {round.name}
                    </Text>
                    <br />
                    <Text style={{ fontSize: 11, color: "#94a3b8" }}>
                      {round.matches.length}{" "}
                      {round.matches.length === 1 ? "مباراة" : "مباريات"}
                    </Text>
                  </div>

                  {/* المباريات */}
                  {round.matches.map((match, mIdx) => (
                    <div
                      key={mIdx}
                      style={{
                        height: slotH,
                        display: "flex",
                        alignItems: "center",
                        paddingInline: 4,
                      }}
                      >
                        <MatchCard
                          match={match}
                          onEdit={(m) => openEdit(m, rIdx, mIdx)}
                        isDraft={isDraft && rIdx === 0}
                        availableTeams={availableTeams}
                        onAssign={(slot, teamId) => handleAssign(match.id, slot, teamId)}
                        assigningMatchId={assigning.matchId}
                        assigningSlot={assigning.slot}
                      />
                    </div>
                  ))}
                </div>

                {/* وصلات SVG */}
                {!isLast && (
                  <div style={{ paddingTop: 46 }}>
                    <Connector
                      matchCount={round.matches.length}
                      slotH={slotH}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {/* كأس الفائز */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              paddingInlineStart: 12,
              paddingTop: 46,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                height: SLOT_BASE * Math.pow(2, t.rounds.length - 1),
                justifyContent: "center",
              }}
            >
              <TrophyOutlined
                style={{
                  fontSize: 30,
                  color: champion ? "#f59e0b" : "#d1d5db",
                }}
              />
              <Text
                style={{
                  fontSize: 11,
                  color: champion ? "#f59e0b" : "#94a3b8",
                  fontWeight: champion ? 700 : 400,
                  textAlign: "center",
                  maxWidth: 60,
                }}
              >
                {champion || "البطل"}
              </Text>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Modal إدخال النتيجة ─── */}
      <Modal
        title={
          <div style={{ textAlign: "center" }}>
            <Text strong style={{ fontSize: 16, color: "#1e293b" }}>
              نتيجة المباراة
            </Text>
            <br />
            <Text style={{ fontSize: 13, color: "#64748b" }}>
              {editing?.team1} <span style={{ color: "#94a3b8" }}>ضد</span>{" "}
              {editing?.team2}
            </Text>
          </div>
        }
        open={!!editing}
        onCancel={() => setEditing(null)}
        footer={null}
        centered
        width={380}
        destroyOnClose
      >
        {editing && (
          <Form form={form} onFinish={handleSave} style={{ marginTop: 16 }}>
            {/* مربعات النتيجة */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 16,
                marginBottom: 20,
              }}
            >
              {/* الفريق الأول */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: "#4f7df3",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontSize: 18,
                    fontWeight: 700,
                  }}
                >
                  {editing.team1?.[0]}
                </div>
                <Text
                  strong
                  style={{
                    fontSize: 12,
                    color: "#1e293b",
                    maxWidth: 80,
                    textAlign: "center",
                  }}
                >
                  {editing.team1}
                </Text>
                <Form.Item
                  name="score1"
                  noStyle
                  rules={[{ required: true, message: "" }]}
                >
                  <InputNumber
                    min={0}
                    max={99}
                    style={{
                      width: 72,
                      textAlign: "center",
                      borderRadius: 10,
                      fontSize: 22,
                      fontWeight: 700,
                    }}
                    placeholder="0"
                    controls={false}
                  />
                </Form.Item>
              </div>

              {/* فاصل */}
              <Text
                style={{
                  fontSize: 22,
                  color: "#94a3b8",
                  fontWeight: 700,
                  marginTop: 30,
                }}
              >
                –
              </Text>

              {/* الفريق الثاني */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: "#7c5cbf",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontSize: 18,
                    fontWeight: 700,
                  }}
                >
                  {editing.team2?.[0]}
                </div>
                <Text
                  strong
                  style={{
                    fontSize: 12,
                    color: "#1e293b",
                    maxWidth: 80,
                    textAlign: "center",
                  }}
                >
                  {editing.team2}
                </Text>
                <Form.Item
                  name="score2"
                  noStyle
                  rules={[{ required: true, message: "" }]}
                >
                  <InputNumber
                    min={0}
                    max={99}
                    style={{
                      width: 72,
                      textAlign: "center",
                      borderRadius: 10,
                      fontSize: 22,
                      fontWeight: 700,
                    }}
                    placeholder="0"
                    controls={false}
                  />
                </Form.Item>
              </div>
            </div>

            {/* أزرار */}
            <div style={{ display: "flex", gap: 8 }}>
              <Button
                block
                htmlType="submit"
                type="primary"
                loading={isSaving}
                style={{
                  borderRadius: 10,
                  background: "linear-gradient(135deg,#4f7df3,#7c5cbf)",
                  border: "none",
                  fontWeight: 600,
                  height: 42,
                }}
              >
                ✓ تأكيد النتيجة
              </Button>
              <Button
                block
                onClick={() => setEditing(null)}
                style={{ borderRadius: 10, height: 42 }}
              >
                إلغاء
              </Button>
            </div>

            {/* خيار التعادل */}
            <div
              style={{
                marginTop: 12,
                padding: "10px 0",
                borderTop: "1px solid #f1f5f9",
                textAlign: "center",
              }}
            >
              <Text style={{ color: "#94a3b8", fontSize: 12 }}>
                في حالة التعادل اختر الفائز يدوياً:
              </Text>
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  marginTop: 8,
                  justifyContent: "center",
                }}
              >
                <Button
                  size="small"
                  onClick={() => forceWinner(editing.team1)}
                  style={{
                    borderRadius: 20,
                    borderColor: "#4f7df3",
                    color: "#4f7df3",
                  }}
                >
                  🏆 {editing.team1}
                </Button>
                <Button
                  size="small"
                  onClick={() => forceWinner(editing.team2)}
                  style={{
                    borderRadius: 20,
                    borderColor: "#7c5cbf",
                    color: "#7c5cbf",
                  }}
                >
                  🏆 {editing.team2}
                </Button>
              </div>
            </div>
          </Form>
        )}
      </Modal>
    </>
  );
}
