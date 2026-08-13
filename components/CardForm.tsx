"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import { CardElement, CardData, CARD_WIDTH, CARD_HEIGHT } from "@/lib/card";
import { getCroppedImage, CropArea } from "@/lib/cropImage";
import { generateBuilderId, suggestBuilderClass } from "@/lib/titles";
import {
  CheckIcon,
  CompassIcon,
  CornerBrackets,
  DashRule,
  DownloadIcon,
  ShareIcon,
  SpinnerIcon,
  UploadIcon,
} from "@/components/decor";

const CAPTION = () =>
  `Just created my official Hacker House Goa 2026 Builder ID! 🏗️🌴 Ready to build the future in paradise! #FrameInGoa`;

// ---------------------------------------------------------------------------
// Confetti burst — zero dependencies, canvas-based
// ---------------------------------------------------------------------------
const CONFETTI_COLORS = ["#FDC404", "#C80F52", "#ffffff", "#4ade80", "#f97316", "#38bdf8"];

function ConfettiBurst({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    type Particle = {
      x: number; y: number;
      vx: number; vy: number;
      rotation: number; rotSpeed: number;
      color: string;
      w: number; h: number;
      opacity: number;
      shape: "rect" | "circle";
    };

    const particles: Particle[] = [];
    const COUNT = 160;
    const cx = canvas.width / 2;

    for (let i = 0; i < COUNT; i++) {
      const angle = (Math.random() * Math.PI * 1.6) - Math.PI * 0.8; // fan upward
      const speed = 6 + Math.random() * 14;
      particles.push({
        x: cx + (Math.random() - 0.5) * 60,
        y: canvas.height * 0.35,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.3,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        w: 6 + Math.random() * 8,
        h: 3 + Math.random() * 4,
        opacity: 1,
        shape: Math.random() > 0.4 ? "rect" : "circle",
      });
    }

    let frame = 0;
    function animate() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frame++;

      let alive = 0;
      for (const p of particles) {
        p.vy += 0.35;       // gravity
        p.vx *= 0.985;      // drag
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        if (frame > 60) p.opacity -= 0.012;
        if (p.opacity <= 0) continue;
        alive++;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      if (alive > 0 && frame < 180) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, [active]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0"
      style={{ zIndex: 9999 }}
    />
  );
}

// ---------------------------------------------------------------------------
// Shared slide-up toast helper
// ---------------------------------------------------------------------------
const SLIDE_TRANSITION = "transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease";
const SLIDE_HIDE = "transform 0.42s cubic-bezier(0.4, 0, 0.6, 1), opacity 0.3s ease";

interface ToastBannerProps {
  show: boolean;
  onDismiss: () => void;
  accentBar: string;
  badgeBg: string;
  badgeShadow: string;
  icon: React.ReactNode;
  title: React.ReactNode;
  subtitle: React.ReactNode;
}

function ToastBanner({ show, onDismiss, accentBar, badgeBg, badgeShadow, icon, title, subtitle }: ToastBannerProps) {
  return (
    <div
      className="fixed left-0 right-0 bottom-0 z-[9998] flex justify-center px-4 pb-4 pointer-events-none"
    >
      <div
        className="w-full max-w-2xl rounded-2xl overflow-hidden pointer-events-auto"
        style={{
          background: "linear-gradient(135deg, #071f14 0%, #0b2e1c 60%)",
          border: "1.5px solid rgba(253,196,4,0.35)",
          boxShadow: "0 -8px 60px rgba(253,196,4,0.15), 0 20px 60px rgba(0,0,0,0.6)",
          transform: show ? "translateY(0)" : "translateY(120%)",
          opacity: show ? 1 : 0,
          transition: show ? SLIDE_TRANSITION : SLIDE_HIDE,
        }}
      >
        <div style={{ height: "3px", background: accentBar }} />

        <div className="flex items-center gap-4 px-5 py-4">
          <div
            className="shrink-0 flex items-center justify-center w-12 h-12 rounded-xl"
            style={{ background: badgeBg, boxShadow: badgeShadow }}
          >
            {icon}
          </div>

          <div className="flex-1 min-w-0">
            <p className="font-black uppercase tracking-tight text-white text-lg leading-none mb-0.5">
              {title}
            </p>
            <p className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.5)" }}>
              {subtitle}
            </p>
          </div>

          <button
            onClick={onDismiss}
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full transition hover:bg-white/10"
            style={{ color: "rgba(255,255,255,0.35)" }}
            aria-label="Dismiss"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

// Party banner — fires when Builder ID is generated
function PartyBanner({ show, onDismiss }: { show: boolean; onDismiss: () => void }) {
  // Auto-dismiss after 4 s
  useEffect(() => {
    if (!show) return;
    const t = setTimeout(onDismiss, 4000);
    return () => clearTimeout(t);
  }, [show, onDismiss]);

  return (
    <ToastBanner
      show={show}
      onDismiss={onDismiss}
      accentBar="linear-gradient(90deg, #C80F52, #FDC404, #C80F52)"
      badgeBg="#FDC404"
      badgeShadow="4px 4px 0px 0px #C80F52"
      icon={<CheckIcon className="w-6 h-6 text-[#071f14]" />}
      title={<>🎉 Builder ID Generated!</>}
      subtitle={
        <>Download below &amp; post with{" "}
          <span style={{ color: "#FDC404", fontWeight: 700 }}>#FrameInGoa</span>{" "}
          to confirm your spot.
        </>
      }
    />
  );
}

// Download banner — fires when PNG is saved
function DownloadBanner({ show, onDismiss }: { show: boolean; onDismiss: () => void }) {
  // Auto-dismiss after 3 s
  useEffect(() => {
    if (!show) return;
    const t = setTimeout(onDismiss, 3000);
    return () => clearTimeout(t);
  }, [show, onDismiss]);

  return (
    <ToastBanner
      show={show}
      onDismiss={onDismiss}
      accentBar="linear-gradient(90deg, #4ade80, #FDC404, #4ade80)"
      badgeBg="#4ade80"
      badgeShadow="4px 4px 0px 0px #16a34a"
      icon={<DownloadIcon className="w-6 h-6 text-[#071f14]" />}
      title={<>✅ PNG Downloaded!</>}
      subtitle={
        <>Your Builder ID is saved. Post with{" "}
          <span style={{ color: "#FDC404", fontWeight: 700 }}>#FrameInGoa</span>{" "}
          to officially register!
        </>
      }
    />
  );
}
// ---------------------------------------------------------------------------

interface CardFormProps {
  onBack: () => void;
}

type Step = 0 | 1 | 2;
const STEPS = ["Photo", "Details", "Share"] as const;

function CardScaler({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setScale(el.offsetWidth / CARD_WIDTH);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-2xl"
      style={{ aspectRatio: `${CARD_WIDTH} / ${CARD_HEIGHT}` }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: CARD_WIDTH, height: CARD_HEIGHT, transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  );
}

function FieldLabel({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between mb-2">
      <span className="text-[11px] font-semibold tracking-[0.18em] uppercase font-mono" style={{ color: "#FDC404" }}>
        {children}
      </span>
      {hint && <span className="text-[11px] italic" style={{ color: "rgba(255,255,255,0.45)" }}>{hint}</span>}
    </div>
  );
}

function StepTracker({ step }: { step: Step }) {
  return (
    <div
      className="flex items-center gap-2 sm:gap-3 mb-7 select-none px-4 py-3 rounded-2xl"
      aria-label="Progress"
      style={{ background: "rgba(7,31,20,0.85)", backdropFilter: "blur(8px)" }}
    >
      {STEPS.map((label, i) => {
        const state = i < step ? "done" : i === step ? "active" : "upcoming";
        return (
          <div key={label} className="flex items-center gap-2 sm:gap-3 flex-1 last:flex-none">
            <div className="flex items-center gap-2 shrink-0">
              <div
                className="flex items-center justify-center w-7 h-7 rounded-full font-mono text-[11px] font-bold shrink-0 transition-colors duration-300"
                style={{
                  background: state === "done" ? "#FDC404" : state === "active" ? "#C80F52" : "rgba(255,255,255,0.12)",
                  color: state === "done" ? "#071f14" : state === "active" ? "#fff" : "rgba(255,255,255,0.5)",
                  boxShadow: state === "active" ? "0 0 0 3px rgba(200,15,82,0.35)" : undefined,
                }}
              >
                {state === "done" ? <CheckIcon className="w-3.5 h-3.5" /> : i + 1}
              </div>
              <span
                className="text-[11px] font-mono uppercase tracking-[0.16em] font-bold hidden sm:inline"
                style={{
                  color: state === "done" ? "#FDC404" : state === "active" ? "#fff" : "rgba(255,255,255,0.45)",
                }}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span
                className="h-0.5 flex-1 min-w-[16px] rounded-full transition-colors duration-300"
                style={{ background: i < step ? "#FDC404" : "rgba(255,255,255,0.15)" }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function CardForm({ onBack }: CardFormProps) {
  const [step, setStep] = useState<Step>(0);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<CropArea | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [name, setName] = useState("");
  const [builderClass, setBuilderClass] = useState("");
  const [team, setTeam] = useState("");

  const [finalImageUrl, setFinalImageUrl] = useState<string | null>(null);
  const [finalBlob, setFinalBlob] = useState<Blob | null>(null);
  const [generating, setGenerating] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showPartyBanner, setShowPartyBanner] = useState(false);
  const [showDownloadBanner, setShowDownloadBanner] = useState(false);

  // Goa-casual input style: no full border, only right + bottom in pink, curved bottom-right
  const inputStyle: React.CSSProperties = {
    background: "#071f14",
    border: "none",
    borderRight: "3px solid #C80F52",
    borderBottom: "3px solid #C80F52",
    borderBottomRightRadius: "999px",
    width: "92%",
    height: "2.6em",
    color: "#FDC404",
    fontWeight: 700,
    paddingLeft: "0.75em",
    fontSize: "1em",
    outline: "none",
    transition: "all 0.25s ease",
    boxShadow: "1.5em 0 0 #071f14",
  };
  const inputHoverClass = "hh-input-goa";

  const cardData: CardData | null = useMemo(() => {
    if (!name) return null;
    return {
      name,
      builderClass: builderClass || suggestBuilderClass(name),
      team: team || "SOLO BUILDER",
      photo: croppedImage || "",
      idNumber: generateBuilderId(name),
    };
  }, [name, builderClass, team, croppedImage]);

  useEffect(() => {
    if (step === 0 && croppedImage) {
      setStep(1);
    }
  }, [step, croppedImage]);

  const onCropComplete = useCallback(
    (_: unknown, croppedAreaPixels: CropArea) => {
      setCroppedArea(croppedAreaPixels);
    },
    []
  );

  const confirmCrop = async () => {
    if (!rawImage || !croppedArea) return;
    const croppedImg = await getCroppedImage(rawImage, croppedArea);
    setCroppedImage(croppedImg);
    setRawImage(null);
  };
  const resetPhoto = () => {
    setCroppedImage(null);
    setFinalImageUrl(null);
    setShareUrl(null);
    setStep(0);
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setRawImage(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(f => f.type.startsWith("image/"));
    if (imageFile) handleFileUpload(imageFile);
  }, []);

  const generateCard = async () => {
    if (!cardData) return;
    setGenerating(true);
    setError(null);

    console.log("Generating card with data:", cardData);

    try {
      const res = await fetch("/api/card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cardData),
      });

      console.log("API response status:", res.status);

      if (!res.ok) {
        const errorText = await res.text();
        console.error("API error:", errorText);
        throw new Error("Card generation failed");
      }

      const blob = await res.blob();
      console.log("Generated blob size:", blob.size);

      setFinalBlob(blob);
      setFinalImageUrl(URL.createObjectURL(blob));
      setStep(2);
      // 🎉 Fire confetti + party banner from the bottom!
      setShowConfetti(false);
      setShowPartyBanner(false);
      requestAnimationFrame(() => {
        setShowConfetti(true);
        setShowPartyBanner(true);
      });
    } catch (err) {
      console.error("Card generation error:", err);
      setError("Something went wrong generating your card. Try again.");
    } finally {
      setGenerating(false);
    }
  };

  function downloadCard() {
    if (!finalImageUrl) return;
    const a = document.createElement("a");
    a.href = finalImageUrl;
    a.download = `${name || "builder"}-hhgoa-2026.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    // 🎉 Show download banner
    setShowDownloadBanner(false);
    requestAnimationFrame(() => setShowDownloadBanner(true));
  }

  async function shareToX() {
    if (!finalBlob) return;
    setError(null);

    const caption = CAPTION();

    // Always open Twitter immediately with pre-filled caption — no waiting for upload
    const tweetIntent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}`;
    window.open(tweetIntent, "_blank");

    // Try native share (mobile) as a bonus — won't block the tweet window
    const file = new File([finalBlob], "hhgoa-builder-id.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: caption }); } catch { /* ignore */ }
    }

    // Try uploading to get a shareable link — build share URL if successful
    try {
      const form = new FormData();
      form.append("image", file);
      const res = await fetch("/api/share", { method: "POST", body: form });
      if (res.ok) {
        const { url } = await res.json();
        const shareLink = `${window.location.origin}/s?img=${encodeURIComponent(url)}&name=${encodeURIComponent(name)}`;
        setShareUrl(shareLink);
      }
    } catch {
      // Upload failed silently — tweet window already opened above
    }
  }

  return (
    <>
      <ConfettiBurst active={showConfetti} />
      <PartyBanner show={showPartyBanner} onDismiss={() => setShowPartyBanner(false)} />
      <DownloadBanner show={showDownloadBanner} onDismiss={() => setShowDownloadBanner(false)} />
      <div
        className="min-h-screen text-hh-cream relative overflow-x-hidden"
        style={{
          backgroundImage: "url('/formPage.png')",
          backgroundSize: "cover",
          backgroundPosition: "center top",
          backgroundRepeat: "no-repeat",
          backgroundAttachment: "scroll",
        }}
      >

        <div className="relative border-b border-dashed border-hh-cream/15">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 h-12 flex items-center justify-between text-hh-cream/45">
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em]">
              <button
                onClick={onBack}
                className="text-hh-cream/60 hover:text-hh-cream transition-colors mr-4"
              >
                ← Back
              </button>
              <span className="text-hh-cream/70 font-semibold">HH · GOA</span>
              <span className="hidden sm:inline">/ BUILDER ID DESK</span>
            </div>
          </div>
        </div>
        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
          <div className="relative text-center mb-12 lg:mb-16 hh-animate-in">
            <h1 className="font-display font-bold tracking-tight text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-7xl text-hh-cream">
              Your Builder ID,
              <br />
              <span className="text-hh-gold">ready in seconds.</span>
            </h1>
            <p className="text-hh-cream/55 mt-5 max-w-lg mx-auto text-[15px] sm:text-base leading-relaxed">
              Upload a photo, add your details, and generate the official Hacker
              House Goa 2026 Builder ID — yours to download and share with{" "}
              <span className="text-hh-gold font-medium">#FrameInGoa</span>.
            </p>
          </div>

          <StepTracker step={step} />

          <div className="grid grid-cols-1 lg:grid-cols-[440px_1fr] gap-8 lg:gap-12 items-start">

            {/* ── GOA-CASUAL FORM PANEL ── */}
            <div
              className="relative overflow-hidden hh-animate-in"
              style={{
                background: "#071f14",
                border: "3px solid #FDC404",
                boxShadow: "-6px 0 0 0 #C80F52",
                transition: "box-shadow 0.3s ease",
              }}
            >
              {/* Corner circle — top-left gold bubble */}
              <div
                aria-hidden
                style={{
                  position: "absolute",
                  top: "-2.8em",
                  left: "-2.8em",
                  width: "5.5em",
                  height: "5.5em",
                  borderBottomRightRadius: "50%",
                  background: "#FDC404",
                  zIndex: 10,
                  boxShadow: "0.25em 0.25em 0 1em #071f14, 0.25em 0.25em 0 1.6em #C80F52",
                }}
              />

              {/* Animated ticker header */}
              <div
                style={{
                  width: "100%",
                  background: "#FDC404",
                  position: "relative",
                  overflow: "hidden",
                  height: "3.8em",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  paddingRight: "1.2em",
                }}
              >
                {/* scrolling text behind */}
                <div
                  aria-hidden
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    display: "flex",
                    alignItems: "center",
                    whiteSpace: "nowrap",
                    color: "#C80F52",
                    fontSize: "13px",
                    fontWeight: 900,
                    letterSpacing: "0.12em",
                    opacity: 0.5,
                    animation: "goa-ticker 10s linear infinite",
                  }}
                >
                  {"· HH GOA 2026 · BUILDER ID · FRAME IN GOA · ".repeat(6)}
                </div>
                {/* step label on top */}
                <span
                  style={{
                    position: "relative",
                    zIndex: 2,
                    color: "#071f14",
                    fontWeight: 900,
                    fontSize: "0.72em",
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    fontFamily: "monospace",
                  }}
                >
                  {step === 0 ? "" : step === 1 ? "" : ""}
                  <span style={{ marginLeft: "1em", opacity: 0.55 }}>
                    {String(step + 1).padStart(2, "0")}
                  </span>
                </span>
              </div>

              {/* keyframes injected once */}
              <style>{`
              @keyframes goa-ticker {
                0%   { transform: translateX(0); }
                100% { transform: translateX(-50%); }
              }
              .hh-input-goa:hover, .hh-input-goa:focus {
                width: 100% !important;
                background: rgba(255,255,255,0.07) !important;
                box-shadow: 0 0 0 #071f14 !important;
                border-right-color: #FDC404 !important;
                border-bottom-color: #FDC404 !important;
              }
              .hh-btn-goa {
                background: #C80F52;
                border: none;
                border-bottom-right-radius: 999px;
                height: 2.8em;
                width: 90%;
                color: white;
                font-weight: 900;
                font-size: 0.95em;
                display: flex;
                align-items: center;
                padding-left: 1em;
                cursor: pointer;
                box-shadow: 2em 0 0 #FDC404;
                transition: all 0.25s ease;
                border-right: 3px solid #FDC404;
                border-bottom: 3px solid #FDC404;
                position: relative;
                overflow: hidden;
              }
              .hh-btn-goa:hover {
                width: 100%;
                background: #FDC404;
                color: #071f14;
                box-shadow: 0 0 0;
                border-right-color: #C80F52;
                border-bottom-color: #C80F52;
              }
              .hh-btn-goa:active { filter: brightness(0.9); }
              .hh-btn-goa:disabled { opacity: 0.4; cursor: not-allowed; }
              .hh-btn-sec {
                background: transparent;
                border: none;
                border-right: 3px solid #C80F52;
                border-bottom: 3px solid #C80F52;
                border-bottom-right-radius: 999px;
                height: 2.4em;
                width: 90%;
                color: rgba(255,255,255,0.55);
                font-weight: 700;
                font-size: 0.82em;
                display: flex;
                align-items: center;
                padding-left: 1em;
                cursor: pointer;
                transition: all 0.25s ease;
              }
              .hh-btn-sec:hover { color: #FDC404; width: 100%; border-right-color: #FDC404; border-bottom-color: #FDC404; }
            `}</style>

              <div className="p-6 sm:p-8" style={{ background: "#0b2e1c" }}>
                {step === 0 && (
                  <>
                    <div className="flex items-center gap-3 mb-6">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-hh-gold text-hh-green-950 font-bold text-sm shrink-0">
                        1
                      </div>
                      <h2 className="font-semibold text-lg text-hh-cream">Upload your photo</h2>
                    </div>

                    {!rawImage ? (
                      <div
                        style={{
                          border: "2px dashed",
                          borderColor: dragActive ? "#FDC404" : "rgba(253,196,4,0.3)",
                          background: dragActive ? "rgba(253,196,4,0.04)" : "transparent",
                          borderBottomRightRadius: "48px",
                          borderTopLeftRadius: "4px",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "1rem",
                          textAlign: "center",
                          padding: "2rem",
                          cursor: "pointer",
                          transition: "all 0.25s ease",
                        }}
                        onDragOver={(e) => e.preventDefault()}
                        onDragEnter={() => setDragActive(true)}
                        onDragLeave={() => setDragActive(false)}
                        onDrop={handleDrop}
                        onClick={() => document.getElementById('photo-input')?.click()}
                      >
                        <div style={{
                          width: "4rem", height: "4rem", borderRadius: "50%",
                          background: "rgba(253,196,4,0.08)",
                          border: "2px solid rgba(253,196,4,0.25)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          <UploadIcon className="w-6 h-6" style={{ color: "#FDC404" }} />
                        </div>
                        <div>
                          <p style={{ color: "rgba(255,255,255,0.8)", fontWeight: 600, marginBottom: "0.25rem" }}>
                            Drop your photo here, or click to browse
                          </p>
                          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.85em" }}>
                            JPG, PNG, HEIC supported · Lightning fast
                          </p>
                        </div>
                        <input
                          id="photo-input"
                          type="file"
                          accept="image/*,.heic"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileUpload(file);
                          }}
                        />
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="relative bg-black rounded-2xl overflow-hidden" style={{ aspectRatio: "1" }}>
                          <Cropper
                            image={rawImage}
                            crop={crop}
                            zoom={zoom}
                            aspect={1}
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onCropComplete={onCropComplete}
                            cropShape="round"
                          />
                        </div>
                        <div>
                          <span className="block text-hh-cream/60 text-sm mb-2 font-mono uppercase tracking-wider">
                            Zoom
                          </span>
                          <input
                            type="range"
                            min={1}
                            max={3}
                            step={0.01}
                            value={zoom}
                            onChange={(e) => setZoom(Number(e.target.value))}
                            className="w-full accent-hh-gold"
                          />
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={() => setRawImage(null)}
                            className="rounded-full py-3 px-5 font-semibold text-sm text-hh-cream/60 border border-hh-cream/15 hover:border-hh-cream/30 hover:text-hh-cream transition"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={confirmCrop}
                            className="flex-1 bg-hh-gold text-hh-green-950 rounded-full py-3 font-bold hover:opacity-90 active:scale-[0.99] transition"
                          >
                            Use this photo
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
                {step === 1 && croppedImage && (
                  <div className="flex flex-col gap-5">
                    <div className="flex items-center gap-4">
                      <img
                        src={croppedImage}
                        alt="cropped preview"
                        className="w-16 h-16 rounded-full border-2 border-dashed border-hh-gold shrink-0"
                      />
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-hh-cream/85">Photo ready</span>
                        <button
                          className="text-sm text-hh-cream/45 underline decoration-hh-cream/25 underline-offset-2 hover:text-hh-cream/80 transition text-left"
                          onClick={resetPhoto}
                        >
                          Change photo
                        </button>
                      </div>
                    </div>

                    <DashRule />

                    <div className="flex items-center gap-3 mb-1">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-hh-gold text-hh-green-950 font-bold text-sm shrink-0">
                        2
                      </div>
                      <h2 className="font-semibold text-lg">Builder details</h2>
                    </div>

                    <div>
                      <FieldLabel>Name</FieldLabel>
                      <input
                        placeholder="Your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={inputHoverClass}
                        style={inputStyle}
                        autoFocus
                      />
                    </div>

                    <div>
                      <FieldLabel hint="optional">Stack/Role</FieldLabel>
                      <input
                        placeholder={name ? suggestBuilderClass(name) : "e.g. AI/ML, Full Stack, Design"}
                        value={builderClass}
                        onChange={(e) => setBuilderClass(e.target.value)}
                        className={inputHoverClass}
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <FieldLabel hint="optional">Team name</FieldLabel>
                      <input
                        placeholder="Team name or solo builder"
                        value={team}
                        onChange={(e) => setTeam(e.target.value)}
                        className={inputHoverClass}
                        style={inputStyle}
                      />
                    </div>

                    <div style={{ marginTop: "0.5rem" }}>
                      <button
                        onClick={generateCard}
                        disabled={!name || generating}
                        className="hh-btn-goa"
                      >
                        {generating ? (
                          <><SpinnerIcon className="w-4 h-4 mr-2" /> Generating…</>
                        ) : (
                          <>✦ Generate my Builder ID</>
                        )}
                      </button>
                    </div>

                    {error && (
                      <p className="text-hh-pink text-sm text-center border border-hh-pink/30 bg-hh-pink/[0.06] rounded-lg py-2 px-3">
                        {error}
                      </p>
                    )}
                  </div>
                )}
                {step === 2 && finalImageUrl && (
                  <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-hh-gold text-hh-green-950 font-bold text-sm shrink-0">
                        3
                      </div>
                      <h2 className="font-semibold text-lg">Ready to share!</h2>
                    </div>

                    <div className="text-center">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-hh-gold/10 border border-hh-gold/40 px-4 py-2 text-sm font-bold text-hh-gold mb-4">
                        <CheckIcon className="w-4 h-4" />
                        Builder ID Generated!
                      </div>
                      <p className="text-hh-cream/60 text-sm">
                        Your HH Goa 2026 Builder ID is ready to download and share with #FrameInGoa
                      </p>
                    </div>

                    <div className="space-y-3">
                      <button
                        onClick={downloadCard}
                        className="hh-btn-goa"
                        style={{ background: "#FDC404", color: "#071f14", borderRightColor: "#C80F52", borderBottomColor: "#C80F52", boxShadow: "2em 0 0 #C80F52" }}
                      >
                        <DownloadIcon className="w-4 h-4 mr-2" />
                        Download PNG
                      </button>

                      <button
                        onClick={shareToX}
                        className="hh-btn-sec"
                      >
                        <ShareIcon className="w-4 h-4 mr-2" />
                        Share on X · #FrameInGoa
                      </button>

                      {shareUrl && (
                        <div className="p-4 bg-hh-cream/5 rounded-xl border border-hh-cream/10">
                          <p className="text-hh-cream/60 text-sm mb-2">Share this link:</p>
                          <div className="flex items-center gap-2">
                            <input
                              value={shareUrl}
                              readOnly
                              className="flex-1 text-xs bg-transparent border border-hh-cream/20 rounded px-2 py-1 text-hh-cream/80"
                            />
                            <button
                              onClick={() => navigator.clipboard.writeText(shareUrl)}
                              className="text-hh-gold hover:text-hh-gold-dim text-sm font-medium"
                            >
                              Copy
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setStep(0);
                        setName("");
                        setBuilderClass("");
                        setTeam("");
                        setCroppedImage(null);
                        setFinalImageUrl(null);
                        setFinalBlob(null);
                        setShareUrl(null);
                        setError(null);
                        setShowPartyBanner(false);
                      }}
                      className="hh-btn-sec"
                      style={{ fontSize: "0.78em" }}
                    >
                      ↻ Create another Builder ID
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="lg:sticky lg:top-10 flex flex-col items-center gap-6 hh-animate-in [animation-delay:100ms]">
              <div className="relative w-full max-w-md mx-auto">
                {finalImageUrl ? (
                  <>
                    <div className="flex justify-start mb-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-hh-gold/10 border border-hh-gold/40 px-3 py-1 text-[10px] font-mono font-bold tracking-[0.14em] text-hh-gold uppercase">
                        <CheckIcon className="w-3 h-3" />
                        Generated
                      </span>
                    </div>
                    <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-black/50 ring-1 ring-hh-cream/10">
                      <img src={finalImageUrl} alt="Your Builder ID" className="w-full block" />
                    </div>
                  </>
                ) : cardData ? (
                  <>
                    <div className="flex justify-start mb-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-hh-cream/[0.06] border border-hh-cream/15 px-3 py-1 text-[10px] font-mono font-bold tracking-[0.14em] text-hh-cream/70 uppercase">
                        <span className="w-1.5 h-1.5 rounded-full bg-hh-gold hh-pulse-ring" />
                        Live preview
                      </span>
                    </div>
                    <div className="relative rounded-2xl shadow-2xl shadow-black/50 ring-1 ring-hh-cream/10">
                      <CardScaler>
                        <CardElement data={cardData} masterSrc="/card-master.png" />
                      </CardScaler>
                      <CornerBrackets inset={-8} size={20} />
                    </div>
                  </>
                ) : (
                  <div
                    className="relative rounded-2xl border-2 border-dashed border-hh-cream/15 flex flex-col items-center justify-center gap-4 text-center px-8"
                    style={{ aspectRatio: `${CARD_WIDTH} / ${CARD_HEIGHT}` }}
                  >
                    <div className="w-20 h-20 rounded-full bg-hh-cream/5 flex items-center justify-center">
                      <CompassIcon className="w-10 h-10 text-hh-cream/30" />
                    </div>
                    <div>
                      <p className="text-hh-cream/60 font-medium mb-1">Builder ID Preview</p>
                      <p className="text-hh-cream/30 text-sm">
                        Upload a photo and add your details to see a live preview
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}