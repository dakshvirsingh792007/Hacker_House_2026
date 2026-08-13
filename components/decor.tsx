/**
 * Purely decorative / presentational pieces for the site chrome around the
 * card. None of this touches card generation, coordinates, or data — it's
 * strictly the surrounding microsite's visual language, echoing motifs
 * already present in public/card-master.png (corner brackets, the compass
 * rose, the circular "MADE IN GOA" stamp, dashed dividers).
 */

export function EyebrowPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-hh-gold/50 bg-hh-gold/[0.06] px-4 py-1.5 text-[11px] font-semibold tracking-[0.28em] text-hh-gold font-mono uppercase">
      <StarIcon className="w-3 h-3" />
      {children}
    </span>
  );
}

/** Pink corner-bracket frame, the same device used around the photo well
 * and the QR code on the card itself. Applied as an absolutely-positioned
 * overlay so it never affects the layout of whatever it wraps. */
export function CornerBrackets({
  className = "",
  size = 22,
  inset = -10,
  color = "var(--hh-pink)",
}: {
  className?: string;
  size?: number;
  inset?: number;
  color?: string;
}) {
  const stroke = 2.5;
  const corner = (rotate: number, top: boolean, left: boolean) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{
        position: "absolute",
        top: top ? inset : "auto",
        bottom: top ? "auto" : inset,
        left: left ? inset : "auto",
        right: left ? "auto" : inset,
        transform: `rotate(${rotate}deg)`,
      }}
    >
      <path
        d="M2 2H10"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
      />
      <path d="M2 2V10" stroke={color} strokeWidth={stroke} strokeLinecap="round" />
    </svg>
  );
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden>
      {corner(0, true, true)}
      {corner(90, true, false)}
      {corner(-90, false, true)}
      {corner(180, false, false)}
    </div>
  );
}

/** The circular stamp badge, mirroring the "EXCLUSIVELY IN GOA" / "MADE IN
 * GOA" stamps on the card. Text runs around the circle via SVG textPath so
 * it reads as an actual stamp rather than a flat icon+label. */
export function StampBadge({
  outer,
  inner,
  className = "",
}: {
  outer: string;
  inner: string;
  className?: string;
}) {
  const id = `stamp-path-${outer.replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <defs>
        {/* Top semicircle only — a full-circle textPath reads upside down
           on its lower half, which looked broken. Real stamps only ever
           run text around the top (and optionally bottom, mirrored). */}
        <path id={id} d="M 14,62 A 46,46 0 1 1 106,62" />
      </defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="var(--hh-gold)" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="50" fill="none" stroke="var(--hh-gold)" strokeWidth="1" strokeDasharray="2 4" />
      <text fill="var(--hh-gold)" fontSize="8.6" fontFamily="var(--font-mono)" letterSpacing="1.6" fontWeight="600">
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
          {outer}
        </textPath>
      </text>
      <g transform="translate(60,60)">
        <StarGlyph size={16} />
      </g>
      <text
        x="60"
        y="86"
        textAnchor="middle"
        fill="var(--hh-gold)"
        fontSize="7.5"
        fontFamily="var(--font-mono)"
        letterSpacing="1.5"
        fontWeight="600"
      >
        {inner}
      </text>
    </svg>
  );
}

function StarGlyph({ size = 16 }: { size?: number }) {
  return (
    <path
      d={`M0,${-size} L${size * 0.22},${-size * 0.22} L${size},0 L${size * 0.22},${size * 0.22} L0,${size} L${-size * 0.22},${size * 0.22} L${-size},0 L${-size * 0.22},${-size * 0.22} Z`}
      fill="var(--hh-gold)"
    />
  );
}

export function StarIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <path
        d="M12 2 L14.2 9.5 L22 12 L14.2 14.5 L12 22 L9.8 14.5 L2 12 L9.8 9.5 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CompassIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M15.5 8.5 L12.8 12.8 L8.5 15.5 L11.2 11.2 Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function UploadIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 15V4" />
      <path d="M7.5 8.5 12 4l4.5 4.5" />
      <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}

export function DownloadIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 4v11" />
      <path d="M7 10.5 12 15.5 17 10.5" />
      <path d="M5 19h14" />
    </svg>
  );
}

export function ShareIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M17.53 3H21l-7.53 8.61L22 21h-6.6l-5.17-6.27L4.2 21H1l8.05-9.2L2 3h6.75l4.67 5.72L17.53 3Zm-1.16 16.17h1.83L7.7 4.73H5.75l10.62 14.44Z" />
    </svg>
  );
}

export function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12.5 9 17.5 20 6.5" />
    </svg>
  );
}

export function SpinnerIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`animate-spin ${className}`} fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** A thin dashed rule with a small diamond at the left end, matching the
 * card's own list-marker glyph (the small ◇ before "GOA, INDIA"). */
export function DashRule({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`} aria-hidden>
      <span className="text-hh-pink text-[10px]">◆</span>
      <span className="h-px flex-1 hh-dashed" />
    </div>
  );
}
