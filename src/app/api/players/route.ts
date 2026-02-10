import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET: Return all players with team data
export async function GET() {
    try {
        const players = await prisma.player.findMany({
            include: { team: true },
            orderBy: { revealOrder: "asc" },
        });
        return Response.json(players);
    } catch (error) {
        return Response.json({ error: (error as Error).message }, { status: 500 });
    }
}

// POST: Create a new player
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const player = await prisma.player.create({
            data: {
                name: String(body.name || ""),
                cardImageUrl: body.cardImageUrl ? String(body.cardImageUrl) : null,
                photoUrl: String(body.photoUrl || "/images/placeholder-player.png"), // Default photo
                position: String(body.position || "MID"),
                overallRating: Number(body.overallRating) || 0,
                cardType: String(body.cardType || "GOLD"),
                basePrice: Number(body.basePrice) || 0,
                soldPrice: body.soldPrice ? Number(body.soldPrice) : null,
                status: String(body.status || "UPCOMING"),
                teamId: body.teamId ? Number(body.teamId) : null,
                revealOrder: Number(body.revealOrder) || 0,
                pace: body.pace ? Number(body.pace) : null,
                shooting: body.shooting ? Number(body.shooting) : null,
                passing: body.passing ? Number(body.passing) : null,
                dribbling: body.dribbling ? Number(body.dribbling) : null,
                defending: body.defending ? Number(body.defending) : null,
                physical: body.physical ? Number(body.physical) : null,
            },
        });
        return Response.json(player, { status: 201 });
    } catch (error) {
        console.error("creates player error", error);
        return Response.json({ error: (error as Error).message }, { status: 500 });
    }
}
