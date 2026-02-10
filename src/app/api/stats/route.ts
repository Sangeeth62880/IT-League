import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
    try {
        // Get player count
        const playerCount = await prisma.player.count();

        // Get team count
        const teamCount = await prisma.team.count();

        // Calculate total prize pool (sum of all sold prices + remaining budgets)
        const teams = await prisma.team.findMany({
            select: { budgetTotal: true },
        });
        const totalPool = teams.reduce((sum, team) => sum + team.budgetTotal, 0);

        return NextResponse.json({
            playerCount,
            teamCount,
            totalPool,
        });
    } catch (error) {
        console.error("Stats API error:", error);
        return NextResponse.json(
            { error: "Failed to fetch stats" },
            { status: 500 }
        );
    }
}
