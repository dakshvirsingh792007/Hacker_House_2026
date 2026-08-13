"use client";

interface LandingPageProps {
  onStartBuilding: () => void;
}

export default function LandingPage({ onStartBuilding }: LandingPageProps) {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background image — fully visible */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/bg_image.png')" }}
      />

      {/* Very light centre vignette so text pops without killing the illustration */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 45%, rgba(7,31,20,0.55) 0%, transparent 100%)",
        }}
      />

      {/* Content — vertically centred, matching the screenshot */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-6xl md:text-8xl font-bold text-hh-cream font-display leading-tight drop-shadow-lg">
          Hacker House
        </h1>

        <h2
          className="text-4xl md:text-6xl font-bold font-display mt-1 mb-6"
          style={{ color: "#f2b807" }}
        >
          Goa 2026
        </h2>

        <p className="text-lg md:text-xl text-hh-cream font-medium mb-3 drop-shadow">
          Create your official Builder ID card in seconds
        </p>

        <p className="text-sm md:text-base text-hh-cream/80 mb-10 max-w-md mx-auto leading-relaxed drop-shadow">
          Upload a photo, add your details, and generate a branded HH Goa 2026
          graphic ready to share with{" "}
          <span className="font-bold" style={{ color: "#f2b807" }}>
            #FrameInGoa
          </span>
        </p>

        <button
          onClick={onStartBuilding}
          className="group flex items-center gap-3 px-10 py-4 rounded-full font-bold text-lg transition-transform duration-200 hover:scale-105 active:scale-95 shadow-xl"
          style={{
            backgroundColor: "#f2b807",
            color: "#071f14",
          }}
        >
          Build My ID Card
          <span className="transform group-hover:translate-x-1 transition-transform text-xl">
            →
          </span>
        </button>
      </div>
    </div>
  );
}
