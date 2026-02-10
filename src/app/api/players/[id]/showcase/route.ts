import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// POST /api/players/[id]/showcase
export async function POST(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const params = await context.params;
        const playerId = parseInt(params.id);

        // Transaction: Unset all others, set this one
        await prisma.$transaction([
            prisma.player.updateMany({
                data: { isShowcased: false }
            }),
            prisma.player.update({
                where: { id: playerId },
                data: { isShowcased: true }
            })
        ]);

        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json(
            { error: error.message || "Failed to set showcase" },
            { status: 500 }
        );
    }
}
