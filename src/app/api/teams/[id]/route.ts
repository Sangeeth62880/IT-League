export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";

// GET: Single team with full roster
export async function GET(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    const team = await prisma.team.findUnique({
        where: { id: parseInt(params.id) },
        include: {
            players: { orderBy: { position: "asc" } },
        },
    });
    if (!team) return Response.json({ error: "Not found" }, { status: 404 });

    const teamWithStats = {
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
    };

    return Response.json(teamWithStats);
}

// PUT: Update team fields
export async function PUT(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const body = await request.json();
        const id = parseInt(params.id);

        const updateData: any = {};
        if (body.name !== undefined) updateData.name = String(body.name);
        if (body.logoUrl !== undefined) updateData.logoUrl = String(body.logoUrl);
        if (body.primaryColor !== undefined) updateData.primaryColor = String(body.primaryColor);
        if (body.secondaryColor !== undefined) updateData.secondaryColor = String(body.secondaryColor);

        if (body.budgetTotal !== undefined) {
            const oldTeam = await prisma.team.findUnique({ where: { id } });
            if (oldTeam) {
                const spent = oldTeam.budgetTotal - oldTeam.budgetRemaining;
                updateData.budgetTotal = Number(body.budgetTotal);
                updateData.budgetRemaining = Number(body.budgetTotal) - spent;
            }
        }

        if (body.budgetRemaining !== undefined) {
            updateData.budgetRemaining = Number(body.budgetRemaining);
        }

        const team = await prisma.team.update({
            where: { id },
            data: updateData,
            include: { players: true },
        });
        return Response.json(team);
    } catch (error: any) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}

// DELETE: Remove team, unassign all players first
export async function DELETE(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const id = parseInt(params.id);

        // Unassign all players from this team
        await prisma.player.updateMany({
            where: { teamId: id },
            data: {
                teamId: null,
                soldPrice: null,
                status: "UPCOMING",
            },
        });

        await prisma.team.delete({ where: { id } });
        return Response.json({ message: "Team deleted", id });
    } catch (error: any) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}
