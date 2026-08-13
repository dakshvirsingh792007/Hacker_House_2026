// Fetches Google Font TTF data at request time for use with next/og's
// ImageResponse `fonts` option. Satori (the renderer behind ImageResponse)
// needs raw TTF/OTF bytes — it can't load @font-face CSS or woff2.
//
// The trick: Google Fonts serves TTF when the request has no modern
// User-Agent header (no woff2 support signaled), which is exactly what a
// server-side `fetch` looks like by default. `text` narrows the request to
// only the glyphs actually needed, keeping the download small.
export async function loadGoogleFont(
  family: string,
  weight: number,
  text: string
): Promise<ArrayBuffer> {
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
    family
  )}:wght@${weight}&text=${encodeURIComponent(text)}`;

  const css = await (await fetch(url)).text();
  const match = css.match(/src: url\(([^)]+)\) format\('(opentype|truetype)'\)/);

  if (!match) {
    throw new Error(`loadGoogleFont: no TTF resource found for ${family}`);
  }

  const res = await fetch(match[1]);
  if (!res.ok) {
    throw new Error(`loadGoogleFont: failed to fetch font bytes for ${family}`);
  }
  return res.arrayBuffer();
}
