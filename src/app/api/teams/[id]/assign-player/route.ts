export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";

// POST: Assign a player to this team with a sold price
export async function POST(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const { playerId, soldPrice } = await request.json();
        const teamId = parseInt(params.id);
        const price = Number(soldPrice) || 0;

        const player = await prisma.player.findUnique({ where: { id: Number(playerId) } });
        if (!player) return Response.json({ error: "Player not found" }, { status: 404 });

        // If player was previously on another team, refund that team
        if (player.teamId && player.soldPrice) {
            await prisma.team.update({
                where: { id: player.teamId },
                data: { budgetRemaining: { increment: player.soldPrice } },
            });
        }

        // Deduct from new team budget
        await prisma.team.update({
            where: { id: teamId },
            data: { budgetRemaining: { decrement: price } },
        });

        // Update player
        const updatedPlayer = await prisma.player.update({
            where: { id: Number(playerId) },
            data: {
                teamId: teamId,
                soldPrice: price,
                status: "SOLD",
            },
            include: { team: true },
        });

        return Response.json(updatedPlayer);
    } catch (error: any) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}
