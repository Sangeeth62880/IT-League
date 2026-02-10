export const dynamic = "force-dynamic";

import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return Response.json({ error: "No file provided" }, { status: 400 });
        }

        // Validate type
        const validTypes = ["image/png", "image/jpeg", "image/webp"];
        if (!validTypes.includes(file.type)) {
            return Response.json({ error: "Invalid file type" }, { status: 400 });
        }

        // Validate size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            return Response.json({ error: "File too large" }, { status: 400 });
        }

        // Generate unique filename
        const ext = file.name.split(".").pop() || "png";
        const type = (formData.get("type") as string) || "player";
        const prefix = type === "team" ? "team" : "player";
        const filename = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

        // Ensure directory exists
        const uploadDir = path.join(process.cwd(), "public", "cards");
        await mkdir(uploadDir, { recursive: true });

        // Write file
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        await writeFile(path.join(uploadDir, filename), buffer);

        return Response.json({ url: `/cards/${filename}` });
    } catch (error: any) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}
