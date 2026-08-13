import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import QRCode from "qrcode";
import fs from "node:fs";
import path from "node:path";
import { CardElement, CARD_WIDTH, CARD_HEIGHT, CardData } from "@/lib/card";
import { loadGoogleFont } from "@/lib/fonts";

export const runtime = "nodejs";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://hhgoa.com";

// Cache master template for performance
let masterSrcCache: string | null = null;
function getMasterSrc(): string {
  if (masterSrcCache) return masterSrcCache;
  const filePath = path.join(process.cwd(), "public", "card-master.png");
  const bytes = fs.readFileSync(filePath);
  masterSrcCache = `data:image/png;base64,${bytes.toString("base64")}`;
  return masterSrcCache;
}

// Cache fonts for performance
const fontCache = new Map<string, ArrayBuffer>();

async function getCachedFont(fontFamily: string, weight: number, text: string) {
  const cacheKey = `${fontFamily}-${weight}`;
  if (fontCache.has(cacheKey)) {
    return fontCache.get(cacheKey)!;
  }
  const font = await loadGoogleFont(fontFamily, weight, text);
  fontCache.set(cacheKey, font);
  return font;
}

// Pre-warm QR code at startup — it's always the same URL, no need to regenerate per request
let qrDataUrlCache: string | null = null;
async function getQrDataUrl(): Promise<string> {
  if (qrDataUrlCache) return qrDataUrlCache;
  qrDataUrlCache = await QRCode.toDataURL(SITE_URL, {
    margin: 0,
    width: 142,
    color: { dark: "#0B3B24", light: "#00000000" },
  });
  return qrDataUrlCache;
}
// Kick off QR pre-warm immediately
getQrDataUrl().catch(() => {});


export async function POST(req: NextRequest) {
  const startTime = Date.now();
  
  try {
    const data = (await req.json()) as CardData;

    // Fast validation
    if (!data.photo) {
      return new Response(JSON.stringify({ error: "photo is required" }), {
        status: 400,
      });
    }
    if (!data.name) {
      return new Response(
        JSON.stringify({ error: "name is required" }),
        { status: 400 }
      );
    }

    // Optimize font loading - only load what we need
    const nameText = data.name.toUpperCase();
    const tagText = ((data.builderClass || "BUILDER") + (data.team || "")).toUpperCase();

    // Load QR code (cached) and fonts in parallel
    const [qrDataUrl, serifFont, sansFontBold] = await Promise.all([
      getQrDataUrl(),
      getCachedFont("Playfair Display", 700, nameText),
      getCachedFont("Inter", 700, tagText),
    ]);

    const response = new ImageResponse(
      (
        <CardElement data={{ ...data, qrDataUrl }} masterSrc={getMasterSrc()} />
      ),
      {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        fonts: [
          { name: "Playfair Display", data: serifFont, weight: 700, style: "normal" },
          { name: "Inter", data: sansFontBold, weight: 700, style: "normal" },
        ],
      }
    );

    const endTime = Date.now();
    console.log(`Card generated in ${endTime - startTime}ms`);

    return response;
  } catch (error) {
    console.error("Card generation error:", error);
    return new Response(JSON.stringify({ error: "Card generation failed" }), {
      status: 500,
    });
  }
}
