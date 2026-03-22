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
} from "antd";
import {
  ArrowRightOutlined,
  TrophyFilled,
  TrophyOutlined,
  EditOutlined,
} from "@ant-design/icons";
import { getTournaments, saveTournaments, advanceWinner, assignTeamToSlot } from "@/lib/tournamentStore";

const { Title, Text } = Typography;

// ── خانة فريق في وضع المسودة ──────────────────────────────────
function DraftSlot({ name, availableTeams, onSelect, color }) {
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
        options={availableTeams.map(tm => ({ value: tm, label: tm }))}
        onChange={onSelect}
        onClick={e => e.stopPropagation()}
      />
    </div>
  );
}

// ── بطاقة المباراة ─────────────────────────────────────────────
function MatchCard({ match, onEdit, isDraft, availableTeams, onAssign }) {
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
    return (
      <div style={{ width: 195 }}>
        <div style={{ width: "100%", background: "#fff", borderRadius: 10, border: "1.5px dashed #cbd5e1", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,.04)" }}>
          <DraftSlot name={match.team1} availableTeams={availableTeams} onSelect={(v) => onAssign(1, v)} color="#4f7df3" />
          <div style={{ height: 1, background: "#f1f5f9" }} />
          <DraftSlot name={match.team2} availableTeams={availableTeams} onSelect={(v) => onAssign(2, v)} color="#7c5cbf" />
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
  const [editing, setEditing] = useState(null); // المباراة المفتوحة في الـ Modal
  const [editCtx, setEditCtx] = useState(null); // { roundIdx, matchIdx }
  const [form] = Form.useForm();
  const [msg, ctx] = message.useMessage();
  const SLOT_BASE = 110;

  useEffect(() => {
    const found = getTournaments().find((x) => x.id === id);
    setT(found ?? null);
  }, [id]);

  // ── فتح Modal إدخال النتيجة ──
  function openEdit(match, roundIdx, matchIdx) {
    setEditing(match);
    setEditCtx({ roundIdx, matchIdx });
    form.setFieldsValue({
      score1: match.score1 ?? null,
      score2: match.score2 ?? null,
    });
  }

  // ── حفظ النتيجة ──
  function handleSave(values) {
    const { score1, score2 } = values;
    const { roundIdx, matchIdx } = editCtx;

    if (
      score1 === null ||
      score1 === undefined ||
      score2 === null ||
      score2 === undefined
    ) {
      msg.error("أدخل نتيجة الفريقَين");
      return;
    }
    if (score1 === score2) {
      msg.warning("النتيجة تعادل! اختر الفريق الفائز يدوياً");
      return;
    }

    const winner = score1 > score2 ? editing.team1 : editing.team2;
    const updated = advanceWinner(
      id,
      roundIdx,
      matchIdx,
      winner,
      score1,
      score2,
    );
    setT({ ...updated });
    setEditing(null);
    msg.success(`🏆 ${winner} فاز بنتيجة ${score1} - ${score2}`);
    const fin = updated.rounds[updated.rounds.length - 1].matches[0];
    if (fin.winner) msg.success(`🎉 البطل: ${fin.winner}`, 4);
  }

  // ── اختيار فائز يدوي عند التعادل ──
  function forceWinner(team) {
    const { score1, score2 } = form.getFieldsValue();
    const { roundIdx, matchIdx } = editCtx;
    const updated = advanceWinner(
      id,
      roundIdx,
      matchIdx,
      team,
      score1 ?? 0,
      score2 ?? 0,
    );
    setT({ ...updated });
    setEditing(null);
    msg.success(`✓ ${team} الفائز بالتعادل`);
  }

  if (!t)
    return (
      <div style={{ padding: 40, textAlign: "center", color: "#94a3b8" }}>
        جاري التحميل...
      </div>
    );

  const isDraft = t.status === "draft";
  const champion = t.rounds[t.rounds.length - 1].matches[0].winner;

  // الفرق المعيّنة بالفعل في الخانات
  const usedTeams = isDraft
    ? t.rounds[0].matches.flatMap(m => [m.team1, m.team2]).filter(Boolean)
    : [];
  // الفرق المتاحة (غير معيّنة بعد)
  const availableTeams = isDraft
    ? t.teams.filter(tm => !usedTeams.includes(tm))
    : [];
  const assignedCount = usedTeams.length;

  // ── تعيين فريق في خانة (وضع المسودة) ──
  function handleAssign(roundIdx, matchIdx, slot, teamName) {
    if (teamName === null) {
      // إعادة تعيين (إزالة الفريق من الخانة)
      const all = getTournaments();
      const tr = all.find(x => x.id === id);
      if (tr) {
        const match = tr.rounds[roundIdx].matches[matchIdx];
        if (slot === 1) match.team1 = null;
        else            match.team2 = null;
        tr.status = "draft";
        saveTournaments(all);
        setT({ ...tr });
      }
      return;
    }
    const updated = assignTeamToSlot(id, roundIdx, matchIdx, slot, teamName);
    if (updated) {
      setT({ ...updated });
      if (updated.status === "active") msg.success("✓ اكتملت التشكيلة — يمكنك الآن إدخال النتائج!");
    }
  }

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
          {isDraft && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {availableTeams.map(tm => (
                <Tag key={tm} style={{ background: "#eef2ff", color: "#4f7df3", border: "none", borderRadius: 20, fontSize: 11 }}>{tm}</Tag>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── الخارطة ─── */}
      <div
        className="flex justify-center items-center"
        style={{
          background: "#fff",
          borderRadius: 14,
          padding: "20px 16px",
          boxShadow: "0 2px 10px rgba(0,0,0,.06)",
          overflowX: "auto",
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
                        onAssign={(slot, team) => handleAssign(rIdx, mIdx, slot, team)}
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
