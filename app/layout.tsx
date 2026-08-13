import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HH Goa 2026 · Builder ID Generator",
  description:
    "Upload a photo, get your Hacker House Goa 2026 Builder ID card. Download it or share it to X with #FrameInGoa.",
  openGraph: {
    title: "HH Goa 2026 · Builder ID Generator",
    description: "Make your Hacker House Goa 2026 Builder ID in one pass. #FrameInGoa",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        {/* Matches the fonts embedded server-side in app/api/card/route.tsx
            so the in-browser preview looks like the final PNG. JetBrains
            Mono is added purely for the site's own UI chrome (labels,
            coordinates, IDs) — it is never used inside the generated card. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-hh-green-950 text-hh-cream">{children}</body>
    </html>
  );
}
