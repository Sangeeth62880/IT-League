
import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';

const adapter = new PrismaLibSql({
    url: 'file:dev.db',
});

const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("🃏 Starting card loader...");

    const cardsDir = path.join(process.cwd(), 'public', 'cards');

    if (!fs.existsSync(cardsDir)) {
        console.error(`❌ Directory not found: ${cardsDir}`);
        process.exit(1);
    }

    const files = fs.readdirSync(cardsDir);
    const imageExtensions = ['.png', '.jpg', '.jpeg', '.webp'];

    // Filter for image files
    const imageFiles = files.filter(file => {
        const ext = path.extname(file).toLowerCase();
        return imageExtensions.includes(ext);
    });

    console.log(`Found ${imageFiles.length} images in /public/cards/`);

    // Get current max reveal order to append new players
    const maxRevealObj = await prisma.player.aggregate({
        _max: {
            revealOrder: true
        }
    });
    let nextRevealOrder = (maxRevealObj._max.revealOrder || 0) + 1;

    let createdCount = 0;

    for (const file of imageFiles) {
        // Derive name from filename
        // "john-doe.png" -> "John Doe"
        // "player_01_striker.jpg" -> "Player 01 Striker"
        const nameRaw = path.basename(file, path.extname(file));
        const name = nameRaw
            .replace(/[-_]/g, ' ')
            .replace(/\b\w/g, c => c.toUpperCase());

        const cardImageUrl = `/cards/${file}`;

        // Check if player already exists by cardImageUrl to avoid duplicates
        const existing = await prisma.player.findFirst({
            where: { cardImageUrl }
        });

        if (existing) {
            console.log(`Skipping existing: ${name} (${file})`);
            continue;
        }

        await prisma.player.create({
            data: {
                name,
                cardImageUrl,
                photoUrl: cardImageUrl, // Use same image as photo fallback
                position: "MID", // Default
                overallRating: 75, // Default
                cardType: "GOLD", // Default
                basePrice: 500, // Default
                status: "UPCOMING",
                revealOrder: nextRevealOrder++,
                // Optional stats left null/undefined
            }
        });

        console.log(`✅ Created player: ${name} (${cardImageUrl})`);
        createdCount++;
    }

    console.log(`\n🎉 Loaded ${createdCount} new player cards from /public/cards/`);
    console.log(`Total images scans: ${imageFiles.length}`);
}

main()
    .catch((e) => {
        console.error("❌ Load failed:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
