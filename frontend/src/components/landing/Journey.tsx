"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { startJourney } from "./journeyEngine";

const EARTH_APPROACH =
  "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/fc3ded42-e845-41f3-a830-5cab512d79cd.mp4";

const STOPS = ["Orbit", "Earth"];

const FACTS = [
  ["SaveBite:", "A marketplace for surplus food."],
  ["Sellers:", "List what's left at a discount."],
  ["Organisations:", "Reserve it and collect it."],
  ["Up here:", "Nothing to eat. Dinner is on Earth."],
];
/**
 * The opening journey. `journeyEngine` adds and removes state classes on these
 * nodes, so className must stay constant here.
 */
export default function Journey() {
  const root = useRef<HTMLDivElement>(null);
  const [landed, setLanded] = useState(false);
  const current = landed ? "Earth" : "Orbit";

  useEffect(
    () =>
      startJourney({
        root: root.current!,
        land: (sync) => (sync ? flushSync(() => setLanded(true)) : setLanded(true)),
      }),
    [],
  );

  return (
    <div ref={root} className="journey">
      <section className="stage" aria-label="Opening journey">
        <canvas className="scene-canvas" aria-hidden="true" />
        <canvas className="portal-canvas" aria-hidden="true" />
        <video className="approach" src={EARTH_APPROACH} muted playsInline preload="auto" aria-hidden="true" />

        <div className="journey-ui">
          <ol className="stops" aria-label="Stops">
            {STOPS.map((name) => (
              <li key={name} className={name === current ? "active" : undefined} aria-current={name === current ? "step" : undefined}>
                {name}
              </li>
            ))}
          </ol>

          <div className="portal-wrap">
            <p className="portal-heading">
              <span>Next:</span>
              <strong>Earth</strong>
            </p>
            <button type="button" className="portal" aria-label="Enter Earth" disabled={landed} />
          </div>

          <button type="button" className="btn btn-secondary journey-skip">Skip to the map</button>

          <div className="stop-content" aria-live="polite">
            <p className="stop-title">{current}</p>
            <dl>
              {!landed && FACTS.map(([term, text]) => (
                <div className="fact" key={term}>
                  <dt>{term}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="floating-logo" src="/android-chrome-192.png" alt="" />
      <div className="preloader-count" aria-hidden="true">
        <span className="preloader-value">0</span>
        <span className="percent">%</span>
      </div>
      <div className="custom-cursor" aria-hidden="true">
        <span className="cursor-orbit" />
        <span className="cursor-dot" />
        <span className="cursor-label">Enter</span>
      </div>
    </div>
  );
}
