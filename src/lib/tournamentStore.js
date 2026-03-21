const KEY = "tartan_tournaments";

function seed() {
  const teams8 = ["النسور","الصواعق","البراكين","الأبطال","الفهود","الأسود","العقبان","الرياح"];
  return [buildTournament("بطولة الربيع 2026", teams8)];
}

export function buildTournament(name, teams) {
  const shuffled = [...teams].sort(() => Math.random() - 0.5);
  const n = shuffled.length;
  const numRounds = Math.log2(n);
  const names = ["دور الـ16","ربع النهائي","نصف النهائي","النهائي"].slice(-(numRounds));

  const rounds = names.map((rName, rIdx) => {
    const count = n / Math.pow(2, rIdx + 1);
    return {
      name: rName,
      matches: Array.from({ length: count }, (_, mIdx) => ({
        id: `r${rIdx}_m${mIdx}`,
        team1: rIdx === 0 ? shuffled[mIdx * 2]     : null,
        team2: rIdx === 0 ? shuffled[mIdx * 2 + 1] : null,
        winner: null,
      })),
    };
  });

  return { id: Date.now().toString(), name, status: "active", teamsCount: n, teams: shuffled, rounds, createdAt: new Date().toISOString() };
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

export function createTournament(name, teams) {
  const t = buildTournament(name, teams);
  const all = getTournaments();
  all.unshift(t);
  saveTournaments(all);
  return t;
}

export function advanceWinner(tournamentId, roundIdx, matchIdx, winner) {
  const all = getTournaments();
  const t = all.find(x => x.id === tournamentId);
  if (!t) return null;
  t.rounds[roundIdx].matches[matchIdx].winner = winner;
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
