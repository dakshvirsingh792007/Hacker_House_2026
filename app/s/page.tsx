import type { Metadata } from "next";
import Link from "next/link";

type Props = {
  searchParams: Promise<{ img?: string; name?: string }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { img, name } = await searchParams;
  const title = name ? `${name}'s Builder ID · Hacker House Goa 2026` : "Hacker House Goa 2026 Builder ID";
  const description = "Generated with the HH Goa 2026 Builder ID card generator. #FrameInGoa";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: img ? [{ url: img, width: 1000, height: 1400 }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: img ? [img] : [],
    },
  };
}

export default async function SharePage({ searchParams }: Props) {
  const { img, name } = await searchParams;

  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      {/* Full-screen background image layer */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          backgroundImage: "url('/formPage.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          zIndex: 0,
        }}
      />

      {/* Content sits above the background */}
      <main
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          padding: 24,
          textAlign: "center",
        }}
      >
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={name ? `${name}'s Builder ID` : "Builder ID"}
            style={{ maxWidth: 360, borderRadius: 16, boxShadow: "0 20px 60px rgba(0,0,0,0.4)" }}
          />
        )}
        <p style={{ color: "#f4ecd8", fontFamily: "sans-serif", fontSize: 16 }}>
          {name ? `${name}'s` : "A"} Hacker House Goa 2026 Builder ID
        </p>
        <Link
          href="/"
          style={{
            color: "#f2b807",
            fontFamily: "sans-serif",
            fontWeight: 700,
            textDecoration: "underline",
          }}
        >
          Make your own →
        </Link>
      </main>
    </div>
  );
}
