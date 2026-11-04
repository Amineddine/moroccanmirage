import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import type { Photo } from "@/lib/photos";
import { COORDS } from "@/data/geo";

/**
 * Share cards in the Full Sun sign style, rendered once at build time:
 * a painted sign with the sun's hard drop shade on the left, a real
 * photograph cut hard on the right (or a saffron plate where we have none),
 * and the carbon base bar. 1200 × 630, the size every network crops from.
 */
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

const C = { white: "#FFFFFF", carbon: "#0D0D0D", cobalt: "#1F3FD1", saffron: "#FFB30F", ink2: "#444444" };

let fonts: Promise<{ name: string; data: Buffer; weight: 800 | 900; style: "normal" }[]> | null = null;
const loadFonts = () =>
  (fonts ??= Promise.all([
    readFile(join(process.cwd(), "src/og/big-shoulders-display-900.ttf")).then((data) => ({ name: "Sign", data, weight: 900 as const, style: "normal" as const })),
    readFile(join(process.cwd(), "src/og/schibsted-grotesk-800.ttf")).then((data) => ({ name: "Text", data, weight: 800 as const, style: "normal" as const })),
  ]));

/** The photograph, cut to the card's right panel and inlined (no network at render time). */
async function photoData(p: Photo): Promise<string> {
  const buf = await sharp(join(process.cwd(), "public", p.src))
    .resize(500, 560, { fit: "cover", position: "attention" })
    .jpeg({ quality: 78, mozjpeg: true })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

const fmt = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;

export async function ogCard({
  label,
  title,
  kicker,
  photo,
  place,
  plate,
  ground = "white",
}: {
  /** small capitals above the sign */
  label: string;
  /** the sign itself: a few words, set in capitals */
  title: string;
  /** one plain line under the sign */
  kicker?: string;
  photo?: Photo | null;
  /** for a plate: the place id (coordinates) when there is no photograph */
  place?: string;
  /** the word painted on the plate when there is no photograph */
  plate?: string;
  ground?: "white" | "saffron" | "carbon" | "cobalt";
}) {
  const bg = { white: C.white, saffron: C.saffron, carbon: C.carbon, cobalt: C.cobalt }[ground];
  const fg = ground === "white" || ground === "saffron" ? C.carbon : C.white;
  const shade = ground === "cobalt" ? C.carbon : C.cobalt;
  const n = title.length;
  // Big Shoulders capitals run about half an em wide: the longest word must fit the 610px column.
  const longest = Math.max(...title.split(/\s+/).map((w) => w.length));
  const size = Math.min(n <= 10 ? 150 : n <= 16 ? 124 : n <= 26 ? 100 : n <= 40 ? 82 : 68, Math.floor(1100 / longest));
  const img = photo ? await photoData(photo) : null;
  const c = place ? COORDS[place] : undefined;

  const sign = (color: string, dx = 0, dy = 0) => (
    <div
      style={{
        position: dx || dy ? "absolute" : "relative",
        top: dy,
        left: dx,
        width: 610,
        display: "flex",
        fontFamily: "Sign",
        fontWeight: 900,
        fontSize: size,
        lineHeight: 0.88,
        textTransform: "uppercase",
        color,
      }}
    >
      {title}
    </div>
  );

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: bg, color: fg, fontFamily: "Text" }}>
        <div style={{ flex: 1, display: "flex" }}>
          <div style={{ width: 700, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "54px 0 46px 56px" }}>
            <div style={{ display: "flex", alignItems: "center", fontSize: 22, letterSpacing: 2.6, textTransform: "uppercase" }}>
              <div style={{ width: 22, height: 22, background: ground === "saffron" ? C.carbon : C.saffron, marginRight: 14 }} />
              {label}
            </div>
            <div style={{ display: "flex", position: "relative" }}>
              {sign(shade, Math.round(size * 0.035), Math.round(size * 0.045))}
              {sign(fg)}
            </div>
            <div style={{ display: "flex", fontSize: 26, lineHeight: 1.25, maxWidth: 600, color: fg }}>{kicker ?? ""}</div>
          </div>
          {img ? (
            <div style={{ width: 500, display: "flex", padding: "0", borderLeft: `6px solid ${C.carbon}` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} width={494} height={560} style={{ width: 494, height: 560, objectFit: "cover" }} alt="" />
            </div>
          ) : (
            <div
              style={{
                width: 500,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: 40,
                background: ground === "saffron" ? C.cobalt : C.saffron,
                color: ground === "saffron" ? C.white : C.carbon,
                borderLeft: `6px solid ${C.carbon}`,
              }}
            >
              <div style={{ display: "flex", fontSize: 22, letterSpacing: 2, textTransform: "uppercase" }}>
                {c ? `${fmt(c[0], "N", "S")} · ${fmt(c[1], "E", "W")}` : "Marrakech · since 2018"}
              </div>
              <div style={{ display: "flex", fontFamily: "Sign", fontSize: (plate ?? "").length > 12 ? 92 : 120, lineHeight: 0.86, textTransform: "uppercase" }}>
                {plate ?? (place ? "Morocco" : "One driver.")}
              </div>
              <div style={{ display: "flex", fontSize: 24 }}>{place ? "Private, chauffeured, start to finish" : "The whole of Morocco."}</div>
            </div>
          )}
        </div>
        <div
          style={{
            height: 70,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 56px",
            background: ground === "carbon" ? C.saffron : C.carbon,
            color: ground === "carbon" ? C.carbon : C.white,
            fontSize: 24,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          <div style={{ display: "flex" }}>Moroccan Mirage</div>
          <div style={{ display: "flex", color: ground === "carbon" ? C.carbon : C.saffron }}>moroccanmirage.com</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await loadFonts() }
  );
}
