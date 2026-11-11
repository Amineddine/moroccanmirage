"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BaseMap, type BaseLayers, useInView, useStrokeScale } from "@/components/lime/mapkit";

type Line = { id: string; name: string; href: string; d: string; len: number };
type Data = { viewBox: [number, number, number, number]; layers: BaseLayers; lines: Line[]; labels: { name: string; x: number; y: number; a?: "start" | "end" | "middle" }[] };

/**
 * Every journey as a fine line on the engraved map. The data loads only when
 * the map is about to scroll into view. When a filter changes, the lines that
 * no longer match fade back and the ones that do are drawn again, together,
 * as one gesture.
 */
export default function OverviewMap({ visible, height, pin, label }: { visible?: string[]; height?: string; pin?: [number, number]; label?: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [ref, near] = useInView<HTMLDivElement>("600px");
  const [drawn, setDrawn] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  useStrokeScale(svg, data?.viewBox);

  useEffect(() => {
    if (!near || data) return;
    fetch("/maps/overview.json")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setFailed(true));
  }, [near, data]);

  // Draw once on arrival, again whenever the filter changes.
  const key = useMemo(() => (visible ? visible.join(",") : "all"), [visible]);
  useEffect(() => {
    if (!data) return;
    setDrawn(false);
    const t = requestAnimationFrame(() => requestAnimationFrame(() => setDrawn(true)));
    return () => cancelAnimationFrame(t);
  }, [data, key]);

  const show = (id: string) => !visible || visible.includes(id);
  const vb = data?.viewBox;

  return (
    <div ref={ref} className="omap">
      <div className="jmap__frame" style={{ aspectRatio: vb ? `${vb[2]} / ${vb[3]}` : "1000 / 893", maxHeight: height }}>
        {data && vb ? (
          <svg ref={svg} viewBox={vb.join(" ")} role="img" aria-label={`Map of Morocco with ${data.lines.filter((l) => show(l.id)).length} journeys drawn on it`}>
            <BaseMap layers={data.layers} viewBox={vb} id="ov" />
            <g>
              {data.lines.map((l, i) => (
                <path
                  key={l.id}
                  d={l.d}
                  pathLength={1}
                  className={`omap__line${show(l.id) ? " is-on" : ""}${drawn && show(l.id) ? " is-drawn" : ""}`}
                  style={{ transitionDelay: drawn ? `${(i % 12) * 60}ms` : "0ms" }}
                />
              ))}
            </g>
            {data.labels.map((t) => (
              <text key={t.name} x={t.x} y={t.y} textAnchor={t.a ?? "middle"} className="omap__lab">
                {t.name}
              </text>
            ))}
            {pin && (
              // Where the reader lands: a gold point with a slow ring, redrawn when it moves.
              <g key={pin.join(",")} className="omap__pin" transform={`translate(${pin[0]} ${pin[1]})`}>
                <circle className="omap__ring" r={40} />
                <circle className="omap__dot" r={12} />
                {label && (
                  <text className="omap__pinlab" x={14} y={-12}>
                    {label}
                  </text>
                )}
              </g>
            )}
          </svg>
        ) : (
          <p className="jmap__state">{failed ? "The map could not load. Every journey is listed below." : "Drawing the map"}</p>
        )}
      </div>
    </div>
  );
}
