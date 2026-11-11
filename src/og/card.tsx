import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import type { Photo } from "@/lib/photos";
import { COORDS } from "@/data/geo";

/**
 * Share cards in Lime, rendered once at build time: the photograph on the
 * left shown in full height, a lime panel on the right with the logo, a quiet
 * label and the title in Ysabeau. 1200 × 630, the size every network crops from.
 */
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

const C = { lime: "#ECEAE4", deep: "#E3DFD7", cedar: "#2A2521", shade: "#5E574F", gold: "#9C7B53", hair: "#CFC8BC" };

type Font = { name: string; data: Buffer; weight: 300 | 400 | 600; style: "normal" };
let fonts: Promise<Font[]> | null = null;
const loadFonts = () =>
  (fonts ??= Promise.all([
    readFile(join(process.cwd(), "src/og/ysabeau-300.ttf")).then((data) => ({ name: "Display", data, weight: 300 as const, style: "normal" as const })),
    readFile(join(process.cwd(), "src/og/ysabeau-office-400.ttf")).then((data) => ({ name: "Text", data, weight: 400 as const, style: "normal" as const })),
    readFile(join(process.cwd(), "src/og/ysabeau-office-600.ttf")).then((data) => ({ name: "Text", data, weight: 600 as const, style: "normal" as const })),
  ]));

let logo: Promise<string> | null = null;
const loadLogo = () =>
  (logo ??= readFile(join(process.cwd(), "public", "moroccan mirage new logoo.png")).then((b) => `data:image/png;base64,${b.toString("base64")}`));

async function photoData(p: Photo): Promise<string> {
  const buf = await sharp(join(process.cwd(), "public", p.src)).resize(620, 630, { fit: "cover", position: "attention" }).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

const fmt = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;

export async function ogCard({
  label,
  title,
  kicker,
  photo,
  place,
}: {
  label: string;
  title: string;
  kicker?: string;
  photo?: Photo | null;
  place?: string;
  plate?: string;
  ground?: string;
}) {
  const [f, mark, img] = await Promise.all([loadFonts(), loadLogo(), photo ? photoData(photo) : Promise.resolve(null)]);
  const c = place ? COORDS[place] : undefined;
  const size = title.length > 34 ? 52 : title.length > 22 ? 60 : 70;
  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", background: C.lime, color: C.cedar, fontFamily: "Text" }}>
        <div style={{ width: 620, height: 630, display: "flex", background: C.deep, alignItems: "center", justifyContent: "center" }}>
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} width={620} height={630} alt="" />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, color: C.shade, fontSize: 24 }}>
              {c ? `${fmt(c[0], "N", "S")}, ${fmt(c[1], "E", "W")}` : "Morocco"}
            </div>
          )}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "52px 48px 48px", textAlign: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mark} width={110} height={88} alt="" />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <div style={{ fontSize: 22, letterSpacing: 1.4, color: C.shade, fontWeight: 400 }}>{label}</div>
            <div style={{ fontFamily: "Display", fontWeight: 300, fontSize: size, lineHeight: 1.06, letterSpacing: -0.5 }}>{title}</div>
            <div style={{ width: 64, height: 1, background: C.gold }} />
            {kicker && <div style={{ fontSize: 24, color: C.shade, lineHeight: 1.4 }}>{kicker}</div>}
          </div>
          <div style={{ fontSize: 19, color: C.shade, letterSpacing: 1 }}>moroccanmirage.com</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: f }
  );
}
