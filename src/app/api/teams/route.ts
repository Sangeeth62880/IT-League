export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";

// GET: Return all teams with their players
export async function GET() {
    const teams = await prisma.team.findMany({
        include: {
            players: {
                orderBy: { position: "asc" },
            },
        },
        orderBy: { name: "asc" },
    });

    // Add calculated fields
    const teamsWithStats = teams.map((team) => ({
        ...team,
        playerCount: team.players.length,
        totalSpent: team.budgetTotal - team.budgetRemaining,
        averageRating:
            team.players.length > 0
                ? Math.round(
                    team.players.reduce((sum, p) => sum + p.overallRating, 0) /
                    team.players.length
                )
                : 0,
    }));

    return Response.json(teamsWithStats);
}

// POST: Create a new team
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const team = await prisma.team.create({
            data: {
                name: String(body.name || ""),
                logoUrl: String(body.logoUrl || ""),
                primaryColor: String(body.primaryColor || "#d4af37"),
                secondaryColor: String(body.secondaryColor || "#ffd700"),
                budgetTotal: Number(body.budgetTotal) || 0,
                budgetRemaining: Number(body.budgetTotal) || 0,
            },
        });
        return Response.json(team, { status: 201 });
    } catch (error: any) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}
