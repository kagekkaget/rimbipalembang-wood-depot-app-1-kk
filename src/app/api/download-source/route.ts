import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import JSZip from "jszip";

export async function GET() {
  try {
    const zip = new JSZip();
    const rootDir = process.cwd();

    // Helper rekursif untuk menambahkan folder
    function addDirectoryToZip(currentDir: string, zipFolder: JSZip) {
      const entries = fs.readdirSync(currentDir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);

        // Jangan sertakan node_modules, .next, .git, dll
        if (
          entry.name === "node_modules" ||
          entry.name === ".next" ||
          entry.name === ".git" ||
          entry.name === ".turbo" ||
          entry.name === ".env"
        ) {
          continue;
        }

        if (entry.isDirectory()) {
          const subFolder = zipFolder.folder(entry.name);
          if (subFolder) {
            addDirectoryToZip(fullPath, subFolder);
          }
        } else if (entry.isFile()) {
          // Lewati file biner besar jika ada
          const content = fs.readFileSync(fullPath);
          zipFolder.file(entry.name, content);
        }
      }
    }

    // Masukkan file-file utama
    addDirectoryToZip(rootDir, zip);

    // Pastikan ada .env.example di dalam zip
    zip.file(
      ".env.example",
      `# Neon Serverless PostgreSQL Database Connection
DATABASE_URL=postgresql://user:password@ep-sample-neon-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require

# JWT Secret Security Key
JWT_SECRET=rimbi_palembang_super_secure_key_2026_mzf

# Node Environment
NODE_ENV=development
`
    );

    const zipBuffer = await zip.generateAsync({
      type: "nodebuffer",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    });

    return new NextResponse(zipBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="RimbiPalembang-SourceCode-MZF-2026.zip"`,
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("Error generating zip:", error);
    return NextResponse.json({ error: "Gagal membuat paket ZIP sumber kode" }, { status: 500 });
  }
}
