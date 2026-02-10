export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";

// POST: Remove a specific player from this team
export async function POST(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const { playerId } = await request.json();
        const teamId = parseInt(params.id);

        const player = await prisma.player.findUnique({
            where: { id: Number(playerId) },
        });

        if (!player || player.teamId !== teamId) {
            return Response.json({ error: "Player not in this team" }, { status: 400 });
        }

        // Refund the sold price to team budget
        if (player.soldPrice) {
            await prisma.team.update({
                where: { id: teamId },
                data: { budgetRemaining: { increment: player.soldPrice } },
            });
        }

        // Unassign player
        await prisma.player.update({
            where: { id: Number(playerId) },
            data: {
                teamId: null,
                soldPrice: null,
                status: "UPCOMING",
            },
        });

        return Response.json({ message: "Player removed from team" });
    } catch (error: any) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}
