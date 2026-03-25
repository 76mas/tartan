import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request, { params }) {
  const { gameid } = await params;

  try {
    const game = await prisma.bookingLink.findUnique({
      where: { id: gameid },
      select: {
          players: true,
          maxPlayers: true,
      }
    });

    if (!game) {
      return NextResponse.json({ error: "Game not found" }, { status: 404 });
    }

    return NextResponse.json({
        playersCount: Array.isArray(game.players) 
            ? game.players.reduce((sum, p) => sum + (parseInt(p["كم شخص تحجز؟"]) || 1), 0) 
            : 0,
        maxPlayers: game.maxPlayers
    });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
