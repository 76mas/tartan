const KEY = "tartan_tournaments";

function seed() {
  const teams8 = ["النسور","الصواعق","البراكين","الأبطال","الفهود","الأسود","العقبان","الرياح"];
  return [buildTournament("بطولة الربيع 2026", teams8)];
}

export function buildTournament(name, teams, shuffle = true) {
  const ordered = shuffle ? [...teams].sort(() => Math.random() - 0.5) : [...teams];
  const n = ordered.length;
  const numRounds = Math.log2(n);
  const names = ["دور الـ16","ربع النهائي","نصف النهائي","النهائي"].slice(-(numRounds));

  const rounds = names.map((rName, rIdx) => {
    const count = n / Math.pow(2, rIdx + 1);
    return {
      name: rName,
      matches: Array.from({ length: count }, (_, mIdx) => ({
        id: `r${rIdx}_m${mIdx}`,
        team1: rIdx === 0 ? ordered[mIdx * 2]     : null,
        team2: rIdx === 0 ? ordered[mIdx * 2 + 1] : null,
        winner: null,
      })),
    };
  });

  return { id: Date.now().toString(), name, status: "active", teamsCount: n, teams: ordered, rounds, createdAt: new Date().toISOString() };
}

export function getTournaments() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) { const d = seed(); localStorage.setItem(KEY, JSON.stringify(d)); return d; }
    return JSON.parse(raw);
  } catch { return []; }
}

export function saveTournaments(list) {
  if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(list));
}

export function createTournament(name, teams, shuffle = true) {
  const t = buildTournament(name, teams, shuffle);
  const all = getTournaments();
  all.unshift(t);
  saveTournaments(all);
  return t;
}

// بطولة مسودة — الخانات فارغة، المستخدم يملؤها داخل الخارطة
export function createDraftTournament(name, teams) {
  const n = teams.length;
  const numRounds = Math.log2(n);
  const names = ["دور الـ16","ربع النهائي","نصف النهائي","النهائي"].slice(-(numRounds));
  const rounds = names.map((rName, rIdx) => ({
    name: rName,
    matches: Array.from({ length: n / Math.pow(2, rIdx + 1) }, (_, mIdx) => ({
      id: `r${rIdx}_m${mIdx}`, team1: null, team2: null, winner: null,
    })),
  }));
  const t = {
    id: Date.now().toString(), name, status: "draft",
    teamsCount: n, teams: [...teams], rounds,
    createdAt: new Date().toISOString(),
  };
  const all = getTournaments();
  all.unshift(t);
  saveTournaments(all);
  return t;
}

// تعيين فريق في خانة محددة (الدور الأول فقط)
export function assignTeamToSlot(tournamentId, roundIdx, matchIdx, slot, teamName) {
  const all = getTournaments();
  const t = all.find(x => x.id === tournamentId);
  if (!t) return null;
  // إزالة الفريق من أي خانة سابقة (إعادة تعيين)
  t.rounds[0].matches.forEach(m => {
    if (m.team1 === teamName) m.team1 = null;
    if (m.team2 === teamName) m.team2 = null;
  });
  const match = t.rounds[roundIdx].matches[matchIdx];
  if (slot === 1) match.team1 = teamName;
  else            match.team2 = teamName;
  // إذا امتلأت كل الخانات → تفعيل البطولة
  const allFilled = t.rounds[0].matches.every(m => m.team1 && m.team2);
  if (allFilled) t.status = "active";
  saveTournaments(all);
  return { ...t };
}

export function advanceWinner(tournamentId, roundIdx, matchIdx, winner, score1, score2) {
  const all = getTournaments();
  const t = all.find(x => x.id === tournamentId);
  if (!t) return null;
  const match = t.rounds[roundIdx].matches[matchIdx];
  match.winner = winner;
  match.score1 = score1 ?? null;
  match.score2 = score2 ?? null;
  const next = t.rounds[roundIdx + 1];
  if (next) {
    const nm = Math.floor(matchIdx / 2);
    if (matchIdx % 2 === 0) next.matches[nm].team1 = winner;
    else                    next.matches[nm].team2 = winner;
  }
  const final = t.rounds[t.rounds.length - 1].matches[0];
  if (final.winner) { t.status = "completed"; t.champion = final.winner; }
  saveTournaments(all);
  return { ...t };
}

export function deleteTournament(id) {
  saveTournaments(getTournaments().filter(t => t.id !== id));
}
