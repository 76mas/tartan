"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Typography, Button, Tag, Popconfirm, message, Tooltip } from "antd";
import { ArrowRightOutlined, TrophyFilled, TrophyOutlined } from "@ant-design/icons";
import { getTournaments, advanceWinner } from "@/lib/tournamentStore";

const { Title, Text } = Typography;

// ── بطاقة المباراة ─────────────────────────────────────────────
function MatchCard({ match, onPick }) {
  const ready = match.team1 && match.team2 && !match.winner;

  function TeamRow({ name, isWinner }) {
    const clickable = ready && !!name;
    return (
      <Tooltip title={clickable ? `اختر "${name}" فائزاً` : ""} placement="top">
        <div
          onClick={() => clickable && onPick(name)}
          style={{
            height: 36, padding: "0 10px",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            background: isWinner ? "#eff6ff" : "transparent",
            cursor: clickable ? "pointer" : "default",
            transition: "background .15s",
            gap: 6,
          }}
          onMouseEnter={e => { if (clickable) e.currentTarget.style.background = "#f0f4ff"; }}
          onMouseLeave={e => { if (!isWinner) e.currentTarget.style.background = "transparent"; }}
        >
          <Text style={{ fontSize: 12, fontWeight: isWinner ? 700 : 400, color: isWinner ? "#4f7df3" : name ? "#1e293b" : "#94a3b8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 110 }}>
            {name || "—"}
          </Text>
          {isWinner && <TrophyFilled style={{ color: "#f59e0b", fontSize: 12, flexShrink: 0 }} />}
        </div>
      </Tooltip>
    );
  }

  return (
    <div style={{
      width: 188, background: "#fff", borderRadius: 10,
      border: `1.5px solid ${match.winner ? "#c7d9ff" : ready ? "#e2e8f0" : "#f1f5f9"}`,
      overflow: "hidden", boxShadow: match.winner ? "0 2px 10px rgba(79,125,243,.1)" : "0 1px 6px rgba(0,0,0,.05)",
    }}>
      <TeamRow name={match.team1} isWinner={match.winner === match.team1} />
      <div style={{ height: 1, background: "#f1f5f9" }} />
      <TeamRow name={match.team2} isWinner={match.winner === match.team2} />
    </div>
  );
}

// ── خطوط الوصل بـ SVG ──────────────────────────────────────────
function Connector({ matchCount, slotH }) {
  const W = 48, totalH = matchCount * slotH;
  const pairs = matchCount / 2;
  return (
    <svg width={W} height={totalH} style={{ flexShrink: 0, display: "block" }}>
      {Array.from({ length: pairs }, (_, i) => {
        const y1 = i * 2 * slotH + slotH / 2;
        const y2 = y1 + slotH;
        const yM = (y1 + y2) / 2;
        return (
          <g key={i} stroke="#cbd5e1" strokeWidth="1.5" fill="none">
            <polyline points={`0,${y1} ${W/2},${y1} ${W/2},${y2} 0,${y2}`} />
            <line x1={W/2} y1={yM} x2={W} y2={yM} />
          </g>
        );
      })}
    </svg>
  );
}

// ── الصفحة الرئيسية ────────────────────────────────────────────
export default function BracketPage() {
  const { id }            = useParams();
  const router            = useRouter();
  const [t, setT]         = useState(null);
  const [msg, ctx]        = message.useMessage();
  const SLOT_BASE         = 110; // slot height for R0

  useEffect(() => {
    const found = getTournaments().find(x => x.id === id);
    setT(found ?? null);
  }, [id]);

  function handlePick(roundIdx, matchIdx, winner) {
    const updated = advanceWinner(id, roundIdx, matchIdx, winner);
    setT({ ...updated });
    msg.success(`✓ ${winner} تقدم للدور التالي`);
    const fin = updated.rounds[updated.rounds.length - 1].matches[0];
    if (fin.winner) msg.success(`🏆 البطل: ${fin.winner}`, 4);
  }

  if (!t) return <div style={{ padding: 40, textAlign: "center", color: "#94a3b8" }}>جاري التحميل...</div>;

  const champion = t.rounds[t.rounds.length - 1].matches[0].winner;

  return (
    <>
      {ctx}

      {/* هيدر */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Button type="text" icon={<ArrowRightOutlined />} onClick={() => router.push("/tournament")}
            style={{ borderRadius: 8, color: "#64748b" }} />
          <div>
            <Title level={4} style={{ margin: 0, color: "#1e293b" }}>{t.name}</Title>
            <Text style={{ color: "#94a3b8", fontSize: 13 }}>{t.teamsCount} فريق • {t.rounds.length} أدوار</Text>
          </div>
        </div>
        {champion && (
          <div style={{ background: "linear-gradient(135deg,#f59e0b,#ef4444)", borderRadius: 12, padding: "10px 20px", display: "flex", alignItems: "center", gap: 8 }}>
            <TrophyFilled style={{ color: "#fff", fontSize: 18 }} />
            <Text strong style={{ color: "#fff", fontSize: 14 }}>البطل: {champion}</Text>
          </div>
        )}
      </div>

      {/* بطاقة Hint */}
      {!champion && (
        <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, padding: "10px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
          <Text style={{ color: "#92400e", fontSize: 13 }}>💡 اضغط على اسم الفريق في المباريات الجاهزة (لديها الفريقان) لتحديد الفائز وتقديمه للدور التالي</Text>
        </div>
      )}

      {/* الخارطة - أفقية قابلة للتمرير */}
      <div style={{ background: "#fff", borderRadius: 14, padding: "20px 16px", boxShadow: "0 2px 10px rgba(0,0,0,.06)", overflowX: "auto" }}>
        {/* الأسطورة */}
        <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
          {[
            { color: "#94a3b8", label: "لم تبدأ" },
            { color: "#4f7df3", label: "جاهزة للعب - اضغط لاختيار الفائز" },
            { color: "#10b981", label: "انتهت - الفائز متقدم" },
          ].map((l, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: l.color }} />
              <Text style={{ fontSize: 11, color: "#64748b" }}>{l.label}</Text>
            </div>
          ))}
        </div>

        {/* الخارطة */}
        <div style={{ direction: "ltr", display: "inline-flex", alignItems: "flex-start", gap: 0, minWidth: "max-content" }}>
          {t.rounds.map((round, rIdx) => {
            const slotH  = SLOT_BASE * Math.pow(2, rIdx);
            const isLast = rIdx === t.rounds.length - 1;
            return (
              <div key={rIdx} style={{ display: "flex", alignItems: "flex-start" }}>
                {/* عمود الجولة */}
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {/* اسم الجولة */}
                  <div style={{ width: 188, textAlign: "center", marginBottom: 10 }}>
                    <Text strong style={{ fontSize: 12, color: "#475569" }}>{round.name}</Text>
                    <br />
                    <Text style={{ fontSize: 11, color: "#94a3b8" }}>{round.matches.length} {round.matches.length === 1 ? "مباراة" : "مباريات"}</Text>
                  </div>

                  {/* المباريات */}
                  {round.matches.map((match, mIdx) => (
                    <div key={mIdx} style={{ height: slotH, display: "flex", alignItems: "center" }}>
                      <MatchCard match={match} onPick={(w) => handlePick(rIdx, mIdx, w)} />
                    </div>
                  ))}
                </div>

                {/* خطوط الوصل */}
                {!isLast && (
                  <div style={{ paddingTop: 44 }}>
                    <Connector matchCount={round.matches.length} slotH={slotH} />
                  </div>
                )}
              </div>
            );
          })}

          {/* كأس الفائز */}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignSelf: "stretch", paddingInlineStart: 16, paddingTop: 44 }}>
            <div style={{ width: 72, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, height: SLOT_BASE * Math.pow(2, t.rounds.length - 1) }}>
              <TrophyOutlined style={{ fontSize: 28, color: champion ? "#f59e0b" : "#d1d5db" }} />
              <Text style={{ fontSize: 11, color: champion ? "#f59e0b" : "#94a3b8", fontWeight: champion ? 700 : 400, textAlign: "center" }}>
                {champion || "البطل"}
              </Text>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
