"use client";

import { useEffect, useState } from "react";
import { MARKETS, type MarketId } from "@/data/plain";

/**
 * Before you go — the same five questions answered for each of the three places
 * our travellers come from.
 *
 * All three answers are in the HTML, so the page is complete without JavaScript
 * and for search engines; the tabs just hide two of them. Which one opens first
 * is guessed from the reader's own time zone after mount — never on the server,
 * where that is unknowable and would only cause a mismatch.
 */
export default function MarketTabs() {
  const [on, setOn] = useState<MarketId>("us");

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (/Australia|Pacific\/(Auckland|Norfolk)/.test(tz)) setOn("au");
      else if (/Europe\/(London|Dublin|Belfast)/.test(tz)) setOn("uk");
    } catch {
      /* the default stands */
    }
  }, []);

  return (
    <div className="mkt">
      <div className="mkt__tabs" role="tablist" aria-label="Where you are travelling from">
        {MARKETS.map((m) => (
          <button
            key={m.id}
            role="tab"
            type="button"
            id={`mkt-tab-${m.id}`}
            aria-selected={on === m.id}
            aria-controls={`mkt-panel-${m.id}`}
            className={`mkt__tab${on === m.id ? " is-on" : ""}`}
            onClick={() => setOn(m.id)}
          >
            <span className="mkt__flag">{m.flag}</span>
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
          className="mkt__panel"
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
