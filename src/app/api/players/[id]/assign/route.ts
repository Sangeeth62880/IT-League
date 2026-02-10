import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// POST /api/players/[id]/assign
export async function POST(
    request: NextRequest,
    context: { params: Promise<{ id: string }> } // Updated to Promise for Next.js 15+
) {
    try {
        const params = await context.params;
        const playerId = parseInt(params.id);
        const { teamId, soldPrice } = await request.json();

        if (!teamId || !soldPrice) {
            return NextResponse.json({ error: "Missing teamId or soldPrice" }, { status: 400 });
        }

        // Transaction: Update Player and Team
        const result = await prisma.$transaction(async (tx) => {
            // 1. Get Team and check budget
            const team = await tx.team.findUnique({ where: { id: teamId } });
            if (!team) throw new Error("Team not found");

            if (team.budgetRemaining < soldPrice) {
                throw new Error(`Insufficient budget. Team has ${team.budgetRemaining}, needs ${soldPrice}`);
            }

            // 2. Update Player
            const updatedPlayer = await tx.player.update({
                where: { id: playerId },
                data: {
                    status: "SOLD",
                    teamId: teamId,
                    soldPrice: soldPrice,
                },
            });

            // 3. Update Team Budget
            await tx.team.update({
                where: { id: teamId },
                data: {
                    budgetRemaining: { decrement: soldPrice },
                },
            });

            // 4. Create Transaction Record
            await tx.transaction.create({
                data: {
                    playerId,
                    teamId,
                    soldPrice,
                },
            });

            return updatedPlayer;
        });

        return NextResponse.json(result);
    } catch (error: any) {
        return NextResponse.json(
            { error: error.message || "Assignment failed" },
            { status: 500 }
        );
    }
}

// DELETE /api/players/[id]/assign (Unassign)
export async function DELETE(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const params = await context.params;
        const playerId = parseInt(params.id);

        const result = await prisma.$transaction(async (tx) => {
            // 1. Get Player
            const player = await tx.player.findUnique({ where: { id: playerId } });
            if (!player || !player.teamId || !player.soldPrice) {
                throw new Error("Player is not sold or assigned");
            }

            // 2. Refund Team
            await tx.team.update({
                where: { id: player.teamId },
                data: {
                    budgetRemaining: { increment: player.soldPrice },
                },
            });

            // 3. Reset Player
            const updatedPlayer = await tx.player.update({
                where: { id: playerId },
                data: {
                    status: "UPCOMING",
                    teamId: null,
                    soldPrice: null,
                },
            });

            // 4. Delete Transaction (optional, or keep for history? User said "Clear teamId and soldPrice, refund team budget". Usually we delete the transaction or mark it valid. I'll delete the transaction for simplicity)
            await tx.transaction.deleteMany({
                where: { playerId, teamId: player.teamId }
            });

            return updatedPlayer;
        });

        return NextResponse.json(result);
    } catch (error: any) {
        return NextResponse.json(
            { error: error.message || "Unassignment failed" },
            { status: 500 }
        );
    }
}
