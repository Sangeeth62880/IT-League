import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET: Single player by ID
export async function GET(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const player = await prisma.player.findUnique({
            where: { id: parseInt(params.id) },
            include: { team: true },
        });
        if (!player) return Response.json({ error: "Not found" }, { status: 404 });
        return Response.json(player);
    } catch (error) {
        return Response.json({ error: (error as Error).message }, { status: 500 });
    }
}

// PUT: Update ANY fields on a player
export async function PUT(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const body = await request.json();
        const id = parseInt(params.id);

        // Build update object — only include fields that were sent
        const updateData: any = {};
        if (body.name !== undefined) updateData.name = String(body.name);
        if (body.cardImageUrl !== undefined) updateData.cardImageUrl = body.cardImageUrl ? String(body.cardImageUrl) : null;
        if (body.photoUrl !== undefined) updateData.photoUrl = String(body.photoUrl);
        if (body.position !== undefined) updateData.position = String(body.position);
        if (body.overallRating !== undefined) updateData.overallRating = Number(body.overallRating);
        if (body.cardType !== undefined) updateData.cardType = String(body.cardType);
        if (body.basePrice !== undefined) updateData.basePrice = Number(body.basePrice);
        if (body.soldPrice !== undefined) updateData.soldPrice = body.soldPrice === null ? null : Number(body.soldPrice);
        if (body.status !== undefined) updateData.status = String(body.status);
        if (body.revealOrder !== undefined) updateData.revealOrder = Number(body.revealOrder);

        // Stats
        if (body.pace !== undefined) updateData.pace = body.pace === null ? null : Number(body.pace);
        if (body.shooting !== undefined) updateData.shooting = body.shooting === null ? null : Number(body.shooting);
        if (body.passing !== undefined) updateData.passing = body.passing === null ? null : Number(body.passing);
        if (body.dribbling !== undefined) updateData.dribbling = body.dribbling === null ? null : Number(body.dribbling);
        if (body.defending !== undefined) updateData.defending = body.defending === null ? null : Number(body.defending);
        if (body.physical !== undefined) updateData.physical = body.physical === null ? null : Number(body.physical);

        // Handle team assignment changes
        if (body.teamId !== undefined) {
            // If unassigning from a team, refund the old team
            const oldPlayer = await prisma.player.findUnique({ where: { id } });
            if (oldPlayer?.teamId && oldPlayer.soldPrice && body.teamId !== oldPlayer.teamId) {
                await prisma.team.update({
                    where: { id: oldPlayer.teamId },
                    data: { budgetRemaining: { increment: oldPlayer.soldPrice } },
                });
            }

            updateData.teamId = body.teamId === null ? null : Number(body.teamId);
        }

        const player = await prisma.player.update({
            where: { id },
            data: updateData,
            include: { team: true },
        });
        return Response.json(player);
    } catch (error) {
        console.error("PUT error", error);
        return Response.json({ error: (error as Error).message }, { status: 500 });
    }
}

// DELETE: Remove a player, refund team if needed
export async function DELETE(
    request: Request,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const id = parseInt(params.id);
        const player = await prisma.player.findUnique({ where: { id } });
        if (!player) return Response.json({ error: "Not found" }, { status: 404 });

        if (player.teamId && player.soldPrice) {
            await prisma.team.update({
                where: { id: player.teamId },
                data: { budgetRemaining: { increment: player.soldPrice } },
            });
        }

        await prisma.player.delete({ where: { id } });
        return Response.json({ message: "Deleted", id });
    } catch (error) {
        return Response.json({ error: (error as Error).message }, { status: 500 });
    }
}
