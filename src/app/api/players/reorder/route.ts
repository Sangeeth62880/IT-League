import { NextResponse } from "next/server";
import prisma from "@/lib/db";

// PUT /api/players/reorder - Reorder players' reveal order
export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { players } = body;

        if (!players || !Array.isArray(players)) {
            return NextResponse.json(
                { error: "Invalid players array" },
                { status: 400 }
            );
        }

        // Update each player's reveal order
        for (let i = 0; i < players.length; i++) {
            const { id } = players[i];
            await prisma.player.update({
                where: { id: parseInt(id.toString()) },
                data: { revealOrder: i + 1 },
            });
        }

        return NextResponse.json({
            message: "Players reordered successfully",
            count: players.length,
        });
    } catch (error) {
        console.error("PUT /api/players/reorder error:", error);
        return NextResponse.json(
            { error: "Failed to reorder players" },
            { status: 500 }
        );
    }
}
