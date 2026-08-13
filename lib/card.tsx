import React from "react";

export type CardData = {
  name: string;
  builderClass: string; // user-entered "role/text" -> shown in the BUILDER CLASS tag
  team: string; // user-entered team name
  photo: string; // data URL or remote URL
  qrDataUrl?: string; // server-generated QR pointing at our site
  /** @deprecated Builder ID is now fixed artwork baked into the master
   * template (HH-GOA-7757) and is no longer rendered dynamically. Kept
   * optional here only so existing callers (lib/titles.ts, app/page.tsx)
   * don't need to change. */
  idNumber?: string;
};

export const CARD_WIDTH = 1017;
export const CARD_HEIGHT = 1546;

export const theme = {
  green: "#0B3B24",
  cream: "#F4ECD8",
  pink: "#EC1E63",
  gold: "#F2B807",
};

const serif = "'Playfair Display', Georgia, serif";
const sans = "'Inter', Arial, sans-serif";

/**
 * Exact pixel regions of the dynamic content, measured against the fixed
 * 1017x1546 master template (public/card-master.png). These must stay in
 * sync with the fill rectangles used to generate that template. Nothing
 * outside these boxes should ever be drawn by this component; everything
 * else (borders, icons, labels, footer, illustrations, Builder ID) is
 * baked into the master image.
 */
const REGIONS = {
  photo: { left: 280, top: 284, width: 470, height: 478, radius: 20 },
  name: { left: 90, top: 776, width: 705, height: 232 },
  builderClass: { left: 90, top: 1068, width: 310, height: 92 },
  team: { left: 558, top: 1078, width: 300, height: 66 },
  qr: { left: 792, top: 1230, width: 142, height: 142 },
} as const;

/** Rough width-based font-size fitting. Satori lays out flex/text boxes
 * like a browser (so wrapping "just works"), but it won't auto-shrink text
 * to fit a box the way `textFit` libraries do in the DOM — so we pick a
 * starting size from the text length instead. Tuned against the reference
 * card's sample strings ("NAVNEET" / "THE CIRCUIT ARCHITECT" / "TEAM
 * BLAZE") and left generous so real user input keeps clearing its box. */
function fitSize(
  text: string,
  steps: Array<{ maxChars: number; size: number }>
): number {
  const len = text.length;
  for (const step of steps) {
    if (len <= step.maxChars) return step.size;
  }
  return steps[steps.length - 1].size;
}

function nameLines(name: string): string[] {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 2) return parts;
  // Keep to at most 2 lines: first word, then the rest joined.
  return [parts[0], parts.slice(1).join(" ")];
}

/**
 * Dynamic overlay only. The fixed master artwork (borders, header, icons,
 * illustrations, footer, and the Builder ID block) is a single background
 * image — see public/card-master.png — and is never redrawn here. Only
 * photo, name, builder class, team, and the QR code are painted on top of
 * it, at fixed coordinates, per user.
 */
export function CardElement({
  data,
  masterSrc,
}: {
  data: CardData;
  masterSrc: string;
}) {
  const { name, builderClass, team, photo, qrDataUrl } = data;
  const lines = nameLines(name || "");

  const longestLine = lines.reduce(
    (a, b) => (a.length > b.length ? a : b),
    ""
  );
  const nameSize = fitSize(
    longestLine,
    [
      { maxChars: 8, size: 108 },
      { maxChars: 10, size: 92 },
      { maxChars: 13, size: 74 },
      { maxChars: 16, size: 60 },
      { maxChars: 999, size: 50 },
    ]
  );

  const builderClassSize = fitSize(builderClass || "", [
    { maxChars: 16, size: 40 },
    { maxChars: 24, size: 33 },
    { maxChars: 32, size: 27 },
    { maxChars: 999, size: 22 },
  ]);

  const teamSize = fitSize(team || "", [
    { maxChars: 8, size: 56 },
    { maxChars: 12, size: 46 },
    { maxChars: 16, size: 36 },
    { maxChars: 22, size: 28 },
    { maxChars: 999, size: 22 },
  ]);

  return (
    <div
      style={{
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        display: "flex",
        position: "relative",
        fontFamily: sans,
      }}
    >
      {/* Fixed master artwork: header, frames, icons, illustrations,
          footer, and the Builder ID block all live in this single image. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={masterSrc}
        width={CARD_WIDTH}
        height={CARD_HEIGHT}
        style={{ position: "absolute", top: 0, left: 0 }}
      />

      {/* Photo */}
      {photo && (
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: REGIONS.photo.left,
            top: REGIONS.photo.top,
            width: REGIONS.photo.width,
            height: REGIONS.photo.height,
            borderRadius: REGIONS.photo.radius,
            overflow: "hidden",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo}
            width={REGIONS.photo.width}
            height={REGIONS.photo.height}
            style={{
              width: REGIONS.photo.width,
              height: REGIONS.photo.height,
              objectFit: "cover",
            }}
          />
        </div>
      )}

      {/* Name */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          position: "absolute",
          left: REGIONS.name.left,
          top: REGIONS.name.top,
          width: REGIONS.name.width,
          height: REGIONS.name.height,
        }}
      >
        {lines.map((line, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              color: theme.cream,
              fontSize: nameSize,
              fontWeight: 700,
              fontFamily: serif,
              lineHeight: 1.05,
              whiteSpace: "nowrap",
            }}
          >
            {line.toUpperCase()}
          </div>
        ))}
      </div>

      {/* Builder class value */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          position: "absolute",
          left: REGIONS.builderClass.left,
          top: REGIONS.builderClass.top,
          width: REGIONS.builderClass.width,
          height: REGIONS.builderClass.height,
          color: "#1A1200",
          fontSize: builderClassSize,
          fontWeight: 700,
          fontFamily: sans,
          lineHeight: 1.15,
        }}
      >
        {builderClass.toUpperCase()}
      </div>

      {/* Team value */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          position: "absolute",
          left: REGIONS.team.left,
          top: REGIONS.team.top,
          width: REGIONS.team.width,
          height: REGIONS.team.height,
          color: theme.pink,
          fontSize: teamSize,
          fontWeight: 700,
          fontFamily: sans,
          lineHeight: 1.1,
        }}
      >
        {team.toUpperCase()}
      </div>

      {/* QR */}
      {qrDataUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={qrDataUrl}
          width={REGIONS.qr.width}
          height={REGIONS.qr.height}
          style={{
            position: "absolute",
            left: REGIONS.qr.left,
            top: REGIONS.qr.top,
            width: REGIONS.qr.width,
            height: REGIONS.qr.height,
          }}
        />
      )}
    </div>
  );
}
