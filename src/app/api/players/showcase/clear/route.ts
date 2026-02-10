import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// POST /api/players/showcase/clear
export async function POST(request: NextRequest) {
    try {
        await prisma.player.updateMany({
            data: { isShowcased: false }
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json(
            { error: error.message || "Failed to clear showcase" },
            { status: 500 }
        );
    }
}
