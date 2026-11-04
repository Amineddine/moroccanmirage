/**
 * The sun over Morocco — the maths behind Full Sun's live light.
 *
 * Low-precision solar position (accurate to well under a degree, which is far
 * finer than a shadow on a screen can show). Pure functions, no dependencies,
 * safe on the server and in the browser.
 *
 * The same arithmetic is inlined, minified, into the pre-paint script in
 * `SunScript.tsx`; keep the two in step.
 */

const RAD = Math.PI / 180;

export const MARRAKECH = { lat: 31.63, lon: -7.99 } as const;

/** Sun altitude and azimuth (degrees; azimuth clockwise from north) at an instant. */
export function sunPosition(ms: number, lat: number, lon: number) {
  const d = ms / 86400000 + 2440587.5 - 2451545.0; // days from J2000
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (280.46061837 + 360.98564736629 * d) * RAD;
  const H = gmst + lon * RAD - ra;
  const phi = lat * RAD;
  const alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H) * Math.cos(dec), Math.sin(dec) * Math.cos(phi) - Math.cos(dec) * Math.sin(phi) * Math.cos(H));
  return { alt: alt / RAD, az: ((az / RAD) % 360 + 360) % 360 };
}

export type SunMode = "day" | "gold" | "blue" | "night";

export function sunMode(alt: number): SunMode {
  if (alt >= 8) return "day";
  if (alt >= 0) return "gold";
  if (alt >= -6) return "blue";
  return "night";
}

/**
 * The shadow a raised letter casts on a south-facing wall, in em.
 * Sun high → the shadow falls down; morning sun (east, the reader's right) →
 * it falls left. When the sun is behind the wall (north of it) or down, the
 * wall is in its own shade and there is no hard shadow: null.
 */
export function wallShadow(alt: number, az: number, depth = 0.05, max = 0.16) {
  const cz = Math.cos(az * RAD);
  if (alt <= 0 || cz > -0.05) return null;
  let dx = depth * Math.tan(az * RAD);
  let dy = (depth * Math.tan(alt * RAD)) / Math.abs(cz);
  const len = Math.hypot(dx, dy);
  if (len > max) {
    dx *= max / len;
    dy *= max / len;
  }
  return { dx, dy };
}

/** Morocco's UTC offset in minutes at an instant (UTC+1; UTC+0 during Ramadan). */
export function moroccoOffset(ms: number): number {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Casablanca",
      timeZoneName: "shortOffset",
    }).formatToParts(new Date(ms));
    const tz = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
    if (tz === "GMT" || tz === "UTC") return 0;
    const m = tz.match(/([+-])(\d{1,2})(?::(\d{2}))?/);
    if (!m) return 60;
    const v = Number(m[2]) * 60 + (m[3] ? Number(m[3]) : 0);
    return m[1] === "-" ? -v : v;
  } catch {
    return 60;
  }
}
