"use server";

import prisma from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

/**
 * جلب جميع البطولات الخاصة بالمالك
 */
export async function getTournamentsAction() {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "انتهت الجلسة" };

    const tournaments = await prisma.tournament.findMany({
      where: { ownerId: user.id },
      include: {
        matches: {
          include: {
            teamA: true,
            teamB: true,
            winner: true
          },
          orderBy: [
            { round: "asc" },
            { matchOrder: "asc" }
          ]
        }
      },
      orderBy: { id: "desc" }
    });

    // تحويل البيانات لشكل Rounds المتوقع في الواجهة الأمامية
    const data = tournaments.map(t => transformTournament(t));

    return { success: true, data };
  } catch (error) {
    console.error("fetch tournaments error:", error);
    return { success: false, error: "فشل جلب البطولات" };
  }
}

/**
 * جلب تفاصيل بطولة محددة
 */
export async function getTournamentByIdAction(id) {
    try {
      const user = await getAuthUser();
      if (!user) return { success: false, error: "انتهت الجلسة" };
  
      const t = await prisma.tournament.findFirst({
        where: { id, ownerId: user.id },
        include: {
          matches: {
            include: { teamA: true, teamB: true, winner: true },
            orderBy: [{ round: "asc" }, { matchOrder: "asc" }]
          }
        }
      });
  
      if (!t) return { success: false, error: "البطولة غير موجودة" };
  
      return { success: true, data: transformTournament(t) };
    } catch (error) {
      return { success: false, error: "فشل جلب بيانات البطولة" };
    }
}

function transformTournament(t) {
    const roundsMap = {};
    const totalMatches = t.matches.length;
    
    t.matches.forEach(m => {
      if (!roundsMap[m.round]) {
        roundsMap[m.round] = {
          name: getRoundName(m.round, totalMatches),
          matches: []
        };
      }
      roundsMap[m.round].matches.push({
        id: m.id,
        team1: m.teamA?.name || null,
        team2: m.teamB?.name || null,
        winner: m.winner?.name || null,
        score1: m.scoreA,
        score2: m.scoreB,
        matchOrder: m.matchOrder,
        teamAId: m.teamAId,
        teamBId: m.teamBId,
        nextMatchId: m.nextMatchId
      });
    });

    const rounds = Object.keys(roundsMap)
      .sort((a, b) => Number(a) - Number(b))
      .map(key => roundsMap[key]);

    // جلب قائمة الفرق الفريدة المشاركة (من الدور الأول)
    const teams = t.matches
        .filter(m => m.round === 1)
        .flatMap(m => [m.teamA?.name, m.teamB?.name])
        .filter(Boolean);

    return {
      ...t,
      teamsCount: t.matches.filter(m => m.round === 1).length * 2,
      teams,
      rounds
    };
}

function getRoundName(round, totalMatches) {
    // تحديد الأسماء بناءً على الدور
    // هذا يعتمد على عدد الفرق الكلي، لكن حالياً سنستخدم تسمية مبسطة
    if (round === 1) return "الدور الأول";
    if (round === 2) return "ربع النهائي";
    if (round === 3) return "نصف النهائي";
    return "النهائي";
}

/**
 * إنشاء بطولة جديدة
 */
export async function createTournamentAction(values) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "يرجى تسجيل الدخول" };

    const { name, teamsCount, teams, shuffle, status = "active" } = values;

    // 1. إنشاء سجل البطولة
    const tournament = await prisma.tournament.create({
      data: {
        name,
        status,
        ownerId: user.id,
      }
    });

    // 2. إنشاء المباريات (Knockout)
    const teamsInOrder = shuffle ? [...teams].sort(() => Math.random() - 0.5) : [...teams];
    const n = parseInt(teamsCount); // 8 or 16
    const roundsCount = Math.log2(n);

    // سنقوم بإنشاء هيكلية المباريات
    // مصفوفة لتخزين الـ IDs للمباريات في كل دور لربطها بالـ nextMatchId
    const roundMatches = []; 

    // البدء من الدور النهائي والرجوع للخلف لسهولة الربط (أو العكس والربط لاحقاً)
    // دعنا نبدأ من الدور الأول
    
    let currentRoundTeamsCount = n;
    let prevRoundMatches = [];

    for (let r = 1; r <= roundsCount; r++) {
        const matchesInRound = currentRoundTeamsCount / 2;
        const currentMatches = [];
        
        for (let m = 0; m < matchesInRound; m++) {
            // جلب الـ Team IDs إذا كان الدور الأول
            let teamAId = null;
            let teamBId = null;

            if (r === 1 && status === "active") {
                teamAId = teamsInOrder[m * 2];
                teamBId = teamsInOrder[m * 2 + 1];
            }

            const match = await prisma.match.create({
                data: {
                    tournamentId: tournament.id,
                    round: r,
                    matchOrder: m,
                    teamAId,
                    teamBId,
                }
            });
            currentMatches.push(match);

            // ربط المباراة السابقة بهذه المباراة
            if (r > 1) {
                const prevM1 = prevRoundMatches[m * 2];
                const prevM2 = prevRoundMatches[m * 2 + 1];
                if (prevM1) await prisma.match.update({ where: { id: prevM1.id }, data: { nextMatchId: match.id } });
                if (prevM2) await prisma.match.update({ where: { id: prevM2.id }, data: { nextMatchId: match.id } });
            }
        }
        
        prevRoundMatches = currentMatches;
        currentRoundTeamsCount /= 2;
    }

    revalidatePath("/tournament");
    return { success: true, data: tournament };
  } catch (error) {
    console.error("create tournament error:", error);
    return { success: false, error: "فشل إنشاء البطولة" };
  }
}

/**
 * تحديث نتيجة مباراة وتصعيد الفائز
 */
export async function updateMatchResultAction(matchId, winnerName, scoreA, scoreB) {
    try {
        const user = await getAuthUser();
        if (!user) return { success: false, error: "غير مصرح لك" };

        const match = await prisma.match.findUnique({
            where: { id: matchId },
            include: { tournament: true, teamA: true, teamB: true }
        });

        if (!match || match.tournament.ownerId !== user.id) return { success: false, error: "المباراة غير موجودة" };

        let winnerId = null;
        if (winnerName === match.teamA?.name) winnerId = match.teamAId;
        else if (winnerName === match.teamB?.name) winnerId = match.teamBId;

        // 1. تحديث نتيجة المباراة الحالية
        await prisma.match.update({
            where: { id: matchId },
            data: {
                scoreA: parseInt(scoreA),
                scoreB: parseInt(scoreB),
                winnerId
            }
        });

        // 2. تصعيد الفائز للمباراة التالية
        if (match.nextMatchId && winnerId) {
            const nextMatch = await prisma.match.findUnique({ where: { id: match.nextMatchId } });
            // إذا كانت المباراة الحالية هي الأولى في الزوج (Order زوجي) فتوضع كفريق A، وإلا ففريق B
            const isTeamAInNext = (match.matchOrder % 2 === 0);
            
            await prisma.match.update({
                where: { id: match.nextMatchId },
                data: {
                    [isTeamAInNext ? "teamAId" : "teamBId"]: winnerId
                }
            });
        }

        // 3. التحقق مما إذا كانت هذه هي المباراة النهائية لتغيير حالة البطولة
        // جلب أعلى دور في البطولة
        const allMatches = await prisma.match.findMany({ where: { tournamentId: match.tournamentId }, orderBy: { round: "desc" } });
        const finalMatch = allMatches[0];
        if (finalMatch.id === matchId && winnerId) {
            await prisma.tournament.update({
                where: { id: match.tournamentId },
                data: { status: "completed" }
            });
        } else if (match.tournament.status === "draft") {
            // إذا كانت مسودة وبدأت المباريات، نحولها لـ active (اختياري)
        }

        revalidatePath(`/tournament/${match.tournamentId}`);
        revalidatePath("/tournament");
        return { success: true };
    } catch (error) {
        console.error("update match error:", error);
        return { success: false, error: "فشل تحديث النتيجة" };
    }
}

/**
 * تعيين فريق في مباراة (لوضع المسودة)
 */
export async function assignTeamToMatchAction(matchId, slot, teamId) {
    try {
        const user = await getAuthUser();
        if (!user) return { success: false, error: "انتهت الجلسة" };

        const match = await prisma.match.findUnique({ where: { id: matchId }, include: { tournament: true } });
        if (!match || match.tournament.ownerId !== user.id) return { success: false, error: "المباراة غير موجودة" };

        // تحديث الخانة المطلوبة
        await prisma.match.update({
            where: { id: matchId },
            data: {
                [slot === 1 ? "teamAId" : "teamBId"]: teamId
            }
        });

        // التحقق مما إذا كان الدور الأول قد اكتمل لتحويل الحالة لـ active
        const tournamentId = match.tournamentId;
        const firstRoundMatches = await prisma.match.findMany({ where: { tournamentId, round: 1 } });
        const allFilled = firstRoundMatches.every(m => m.teamAId && m.teamBId);
        
        if (allFilled) {
            await prisma.tournament.update({ where: { id: tournamentId }, data: { status: "active" } });
        }

        revalidatePath(`/tournament/${tournamentId}`);
        revalidatePath("/tournament");
        return { success: true };
    } catch (error) {
        return { success: false, error: "فشل تعيين الفريق" };
    }
}

/**
 * حذف بطولة
 */
export async function deleteTournamentAction(id) {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "غير مصرح لك" };

    // حذف المباريات أولاً (أو ستحذف تلقائياً إذا كان هناك Cascade)
    await prisma.match.deleteMany({ where: { tournamentId: id } });
    await prisma.tournament.delete({ 
      where: { id, ownerId: user.id } 
    });

    revalidatePath("/tournament");
    return { success: true };
  } catch (error) {
    console.error("delete tournament error:", error);
    return { success: false, error: "فشل حذف البطولة" };
  }
}
