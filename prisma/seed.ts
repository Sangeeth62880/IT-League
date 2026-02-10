import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const adapter = new PrismaLibSql({
    url: "file:dev.db",
});

const prisma = new PrismaClient({ adapter });

// Team data
const teams = [
    {
        name: "Royal Challengers",
        logoUrl: "/images/team-logos/rc.png",
        primaryColor: "#e31837",
        secondaryColor: "#1c1c1c",
        budgetRemaining: 10000,
        budgetTotal: 10000,
    },
    {
        name: "Mumbai Strikers",
        logoUrl: "/images/team-logos/ms.png",
        primaryColor: "#004ba0",
        secondaryColor: "#ffd700",
        budgetRemaining: 10000,
        budgetTotal: 10000,
    },
    {
        name: "Chennai Warriors",
        logoUrl: "/images/team-logos/cw.png",
        primaryColor: "#ffcc00",
        secondaryColor: "#1c4587",
        budgetRemaining: 10000,
        budgetTotal: 10000,
    },
    {
        name: "Kolkata Knights",
        logoUrl: "/images/team-logos/kk.png",
        primaryColor: "#6a0dad",
        secondaryColor: "#ffd700",
        budgetRemaining: 10000,
        budgetTotal: 10000,
    },
    {
        name: "Delhi Dynamos",
        logoUrl: "/images/team-logos/dd.png",
        primaryColor: "#00aaff",
        secondaryColor: "#ff5733",
        budgetRemaining: 10000,
        budgetTotal: 10000,
    },
];

// Raw player list from user
const rawPlayers = [
    { name: "Mohamed Shibil E", position: "MID" },
    { name: "Safeer", position: "GK" },
    { name: "Aboobacker F A", position: "FWD" },
    { name: "Akash", position: "DEF" },
    { name: "George M Peter", position: "MID" },
    { name: "Jude Thomas", position: "MID" },
    { name: "Aadir Arfath", position: "DEF" },
    { name: "Pranav", position: "FWD" },
    { name: "Ajaz", position: "MID" },
    { name: "Arjun Sunil", position: "FWD" },
    { name: "Shahab ahmed", position: "FWD" },
    { name: "Sooraj Sunilkumar", position: "GK" },
    { name: "Aboobacker F A", position: "FWD" },
    { name: "Meshal K", position: "FWD" },
    { name: "Abinavdev", position: "MID" },
    { name: "AJIT KUMAR", position: "FWD" },
    { name: "Ashwin A", position: "FWD" },
    { name: "Tejas", position: "MID" },
    { name: "Haebel", position: "GK" },
    { name: "Khaja Rizwan Ali", position: "DEF" },
    { name: "Livin Linson", position: "MID" },
    { name: "Aswath S", position: "DEF" },
    { name: "Ajayyy", position: "MID" },
    { name: "Adwaith K S", position: "MID" },
    { name: "Ithban", position: "MID" },
    { name: "Arjun Achuthan", position: "MID" },
    { name: "Aswin Subhash", position: "FWD" },
    { name: "Rana", position: "FWD" },
    { name: "Aswin k s", position: "MID" },
    { name: "Anupam Vijay", position: "MID" },
    { name: "koya", position: "DEF" },
    { name: "Akshay A A", position: "FWD" },
    { name: "YADHU KRISHNA", position: "FWD" },
    { name: "Nufaih", position: "DEF" },
    { name: "Sai Vignesh", position: "DEF" },
    { name: "Irfan", position: "FWD" },
    { name: "Jacob Philip", position: "MID" },
    { name: "Wasim", position: "FWD" },
];

async function main() {
    console.log("🌱 Starting seed...");

    // Clear existing data
    console.log("Clearing existing data...");
    await prisma.transaction.deleteMany();
    // AuctionState removed
    await prisma.player.deleteMany();
    await prisma.team.deleteMany();

    // Create teams
    console.log("Creating teams...");
    for (const team of teams) {
        await prisma.team.create({
            data: team,
        });
    }
    console.log(`✅ Created ${teams.length} teams`);

    // Create players
    console.log("Creating players...");

    // Shuffle players for random reveal order
    const shuffledPlayers = [...rawPlayers].sort(() => Math.random() - 0.5);

    let revealOrder = 1;
    for (const p of shuffledPlayers) {
        // Generate random stats and price
        const overallRating = Math.floor(Math.random() * (95 - 75 + 1)) + 75;
        const basePrice = Math.floor(Math.random() * (15 - 5 + 1)) * 100; // 500 to 1500 in steps of 100

        let cardType = "BRONZE";
        if (overallRating >= 90) cardType = "ICONIC";
        else if (overallRating >= 85) cardType = "GOLD";
        else if (overallRating >= 80) cardType = "SILVER";

        // Assign a random placeholder image if actual one missing
        // For now, we point to a generic placeholder or existing ones
        // We'll use the id-based approach or random 1-25 if they exist
        const randomImgId = Math.floor(Math.random() * 25) + 1;
        const photoUrl = `/images/players/player-${randomImgId}.png`;

        await prisma.player.create({
            data: {
                name: p.name,
                position: p.position,
                photoUrl: photoUrl, // Use placeholder/random for now
                overallRating,
                cardType,
                basePrice,
                revealOrder: revealOrder++,
                status: "UPCOMING",
                // Random stats
                pace: Math.floor(Math.random() * 40) + 50,
                shooting: Math.floor(Math.random() * 40) + 50,
                passing: Math.floor(Math.random() * 40) + 50,
                dribbling: Math.floor(Math.random() * 40) + 50,
                defending: Math.floor(Math.random() * 40) + 50,
                physical: Math.floor(Math.random() * 40) + 50,
            },
        });
    }
    console.log(`✅ Created ${rawPlayers.length} players`);

    console.log("🎉 Seed completed successfully!");
}

main()
    .catch((e) => {
        console.error("❌ Seed failed:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
