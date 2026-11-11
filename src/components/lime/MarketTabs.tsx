"use client";

import { useEffect, useRef, useState } from "react";
import { MARKETS, type MarketId } from "@/data/plain";

/**
 * The practical answers for each of the three places our travellers come
 * from. All three panels are in the HTML (complete without JavaScript and for
 * search engines); which one opens first is guessed from the reader's own
 * time zone after mount. Arrow keys move between tabs (WAI-ARIA tabs pattern).
 */
export default function MarketTabs() {
  const [on, setOn] = useState<MarketId>("us");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (/Australia|Pacific\/(Auckland|Norfolk)/.test(tz)) setOn("au");
      else if (/Europe\/(London|Dublin|Belfast)/.test(tz)) setOn("uk");
    } catch {
      /* the default stands */
    }
  }, []);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = MARKETS.length;
    const to = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    setOn(MARKETS[to].id);
    tabs.current[to]?.focus();
  };

  return (
    <div className="mkt">
      <div className="mkt__tabs" role="tablist" aria-label="Where you are travelling from">
        {MARKETS.map((m, i) => (
          <button
            key={m.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            type="button"
            id={`mkt-tab-${m.id}`}
            aria-selected={on === m.id}
            aria-controls={`mkt-panel-${m.id}`}
            tabIndex={on === m.id ? 0 : -1}
            className="mkt__tab"
            onClick={() => setOn(m.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {m.label}
          </button>
        ))}
      </div>
      {MARKETS.map((m) => (
        <div
          key={m.id}
          role="tabpanel"
          id={`mkt-panel-${m.id}`}
          aria-labelledby={`mkt-tab-${m.id}`}
          hidden={on !== m.id}
          tabIndex={0}
        >
          <dl className="mkt__facts">
            {m.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <p className="mkt__advice">
            Entry rules change. Before you book, check{" "}
            <a href={m.advisory.href} target="_blank" rel="noopener noreferrer">
              {m.advisory.label}
            </a>
            .
          </p>
        </div>
      ))}
    </div>
  );
}
