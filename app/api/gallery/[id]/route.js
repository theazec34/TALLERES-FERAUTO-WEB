import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const IMAGE_MAP = {
  "restauracion-1": "restauracion-1.png",
  "restauracion-2": "restauracion-2.png",
  "restauracion-3": "restauracion-3.png",
  "restauracion-final-1": "restauracion-final-1.png",
  "restauracion-final-2": "restauracion-final-2.png",
  "multimedia-1": "multimedia-1.png",
  "multimedia-2": "multimedia-2.png",
  "mantenimiento": "mantenimiento.jpg",
  "equipo-taller": "equipo-taller.png",
  logo: "logo.jpg"
};

function renderPlaceholderSvg(label) {
  const safeLabel = String(label).replace(/[^a-zA-Z0-9- ]/g, "").slice(0, 48) || "imagen";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800" role="img" aria-label="${safeLabel}">
  <defs>
    <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stop-color="#fff7ed"/>
      <stop offset="100%" stop-color="#ffedd5"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#bg)"/>
  <circle cx="220" cy="160" r="120" fill="#fdba74" opacity="0.4"/>
  <circle cx="980" cy="640" r="180" fill="#fb923c" opacity="0.28"/>
  <text x="50%" y="48%" text-anchor="middle" font-family="Arial, sans-serif" font-size="48" fill="#9a3412">Foto pendiente</text>
  <text x="50%" y="57%" text-anchor="middle" font-family="Arial, sans-serif" font-size="32" fill="#c2410c">${safeLabel}</text>
</svg>`;
}

export async function GET(_request, { params }) {
  const imageFile = IMAGE_MAP[params.id];
  if (!imageFile) {
    return NextResponse.json({ error: "Imagen no encontrada" }, { status: 404 });
  }

  const imagePath = path.join(process.cwd(), "public", "images", imageFile);

  try {
    const buffer = await readFile(imagePath);
    return new Response(buffer, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600"
      }
    });
  } catch {
    const svg = renderPlaceholderSvg(params.id);
    return new Response(svg, {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "no-store"
      }
    });
  }
}
