"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import FoodMark from "@/components/FoodMark";
import { bundlesApi } from "@/lib/api/api";
import type { BundlePosting } from "@/lib/api/types";
import { project } from "./cities";
import { MAP_HEIGHT, MAP_WIDTH, STATES } from "./indiaStates";
import { groupByCity, sampleListings, toListing, type CityFood, type Listing } from "./listings";

const STATE_NAMES = Object.fromEntries(STATES.map((s) => [s.id, s.name]));

const radius = (c: CityFood) => Math.min(18, 7.5 + Math.sqrt(c.available) * 1.35);

type Side = "right" | "left";

/** Gives each city name a side where it clears other markers and names, or none. */
function placeLabels(cities: CityFood[]): Map<string, Side> {
  const dots = cities.map((c) => ({ name: c.city.name, r: radius(c), ...project(c.city) }));
  const taken = dots.map((d) => ({ owner: d.name, x1: d.x - d.r, x2: d.x + d.r, y1: d.y - d.r, y2: d.y + d.r }));
  const sides = new Map<string, Side>();
  for (const d of dots) {
    const width = d.name.length * 9.6 + 6;
    for (const side of ["right", "left"] as const) {
      const x1 = side === "right" ? d.x + d.r : d.x - d.r - width;
      const box = { owner: d.name, x1, x2: x1 + width, y1: d.y - 9, y2: d.y + 9 };
      const clear = taken.every(
        (t) => t.owner === d.name || t.x2 < box.x1 || t.x1 > box.x2 || t.y2 < box.y1 || t.y1 > box.y2,
      );
      if (clear) {
        taken.push(box);
        sides.set(d.name, side);
        break;
      }
    }
  }
  return sides;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const pickup = (l: Listing) => {
  const start = new Date(l.pickupStart);
  const end = new Date(l.pickupEnd);
  const time = (d: Date) => d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  const day = start.toDateString() === new Date().toDateString()
    ? "Today"
    : start.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  return `${day}, ${time(start)} to ${time(end)}`;
};

type Source = "loading" | "live" | "sample" | "error";

interface Props {
  /** Show labelled sample listings when nothing live can be placed. Never on in production. */
  sampleWhenEmpty?: boolean;
}

export default function FoodMap({ sampleWhenEmpty = process.env.NODE_ENV === "development" }: Props) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [source, setSource] = useState<Source>("loading");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const panel = useRef<HTMLElement>(null);

  // On phones the panel sits below the map, so bring it up when a marker is
  // tapped. Runs after render because the city list is a different height.
  useEffect(() => {
    if (selected && panel.current && panel.current.getBoundingClientRect().top > window.innerHeight * 0.6) {
      panel.current.scrollIntoView({ block: "start" });
    }
  }, [selected]);

  useEffect(() => {
    let stale = false;
    const show = (next: Listing[], from: Source) => {
      if (stale) return;
      const useSample = sampleWhenEmpty && groupByCity(next).cities.length === 0;
      setListings(useSample ? sampleListings() : next);
      setSource(useSample ? "sample" : from);
    };
    bundlesApi
      .listForMap()
      .then((page: { content?: BundlePosting[] }) => show((page.content ?? []).map(toListing), "live"))
      .catch(() => show([], "error"));
    return () => { stale = true; };
  }, [sampleWhenEmpty]);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(listings.map((l) => l.category))).sort()],
    [listings],
  );
  const { cities, unplaced } = useMemo(
    () => groupByCity(category === "All" ? listings : listings.filter((l) => l.category === category)),
    [listings, category],
  );

  const open = cities.find((c) => c.city.name === selected) ?? null;
  const fedStates = new Set(cities.map((c) => c.city.state));
  const total = cities.reduce((sum, c) => sum + c.available, 0);
  const sides = useMemo(() => placeLabels(cities), [cities]);

  return (
    <div className="food-map" id="map">
      <div className="map-figure">
        <div className="map-glass" aria-hidden="true" />
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          role="group"
          aria-label="Map of India showing cities with surplus food"
        >
          <g className="map-states" aria-hidden="true">
            {STATES.map((s) => (
              <path
                key={s.id}
                d={s.path}
                className={[
                  fedStates.has(s.id) ? "has-food" : "",
                  open?.city.state === s.id ? "is-open" : "",
                ].join(" ").trim() || undefined}
              />
            ))}
          </g>
          {/* Fullest first, so neighbours like Gaya and Pune are drawn on top of bigger circles */}
          {cities.map((c) => {
            const { x, y } = project(c.city);
            const r = radius(c);
            const name = c.city.name;
            const isOpen = open === c;
            const side = sides.get(name) ?? (isOpen || hovered === name ? "right" : null);
            const toggle = () => setSelected(isOpen ? null : name);
            return (
              <g
                key={name}
                role="button"
                tabIndex={0}
                aria-pressed={isOpen}
                aria-label={`${name}: ${plural(c.available, "bundle")} from ${plural(c.sellers, "seller")}`}
                className={`map-marker ${isOpen ? "is-open" : ""}`}
                transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
                onClick={toggle}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
                }}
                onPointerEnter={() => setHovered(name)}
                onPointerLeave={() => setHovered(null)}
              >
                <circle className="marker-hit" r={Math.max(r, 22)} />
                <circle className="marker-dot" r={r} />
                <text className="marker-count" dy="0.35em">{c.available}</text>
                {side && (
                  <text
                    className="marker-name"
                    x={side === "right" ? r + 5 : -r - 5}
                    dy="0.35em"
                    textAnchor={side === "right" ? "start" : "end"}
                  >
                    {name}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <section ref={panel} className="map-panel glass" aria-label="Who has food">
        <header>
          {open ? (
            <>
              <button type="button" className="map-back" onClick={() => setSelected(null)}>
                All of India
              </button>
              <h2>{open.city.name}</h2>
              <p>
                {STATE_NAMES[open.city.state] !== open.city.name && `${STATE_NAMES[open.city.state]}. `}
                {plural(open.available, "bundle")} from {plural(open.sellers, "seller")}
              </p>
            </>
          ) : (
            <>
              <h2>Who has food</h2>
              <p aria-live="polite">
                {source === "loading"
                  ? "Looking for bundles…"
                  : cities.length > 0
                    ? `${plural(total, "bundle")} in ${cities.length === 1 ? "1 city" : `${cities.length} cities`}`
                    : source === "error"
                      ? "Listings can't be loaded right now. Try again in a few minutes."
                      : "Nothing is listed on the map right now."}
              </p>
            </>
          )}
        </header>

        {source === "sample" && (
          <p className="map-sample">Sample listings, for preview only. Live bundles replace them once sellers in India post.</p>
        )}

        {categories.length > 2 && (
          <div className="filters" role="group" aria-label="Filter by category">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={`filter-btn ${c === category ? "active" : ""}`}
                aria-pressed={c === category}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {open ? (
          <ul className="map-list">
            {open.listings.map((l) => (
              <li key={l.id} className="map-listing">
                <div>
                  <strong><FoodMark type={l.foodType} /> {l.title}</strong>
                  <span>{l.available} left</span>
                </div>
                <p>{l.seller}, {l.area}</p>
                <p>{pickup(l)}</p>
                {l.href && <Link href={l.href} className="link">View and reserve</Link>}
              </li>
            ))}
          </ul>
        ) : (
          <ul className="map-list">
            {cities.map((c) => (
              <li key={c.city.name}>
                <button
                  type="button"
                  className="map-city"
                  onClick={() => setSelected(c.city.name)}
                  onPointerEnter={() => setHovered(c.city.name)}
                  onPointerLeave={() => setHovered(null)}
                >
                  <strong>{c.city.name}</strong>
                  <span>{plural(c.sellers, "seller")}</span>
                  <span>{c.available}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {source === "live" && unplaced > 0 && (
          <p className="map-unplaced">
            {plural(unplaced, "more listing")} without a city we recognise.{" "}
            <Link href="/bundles" className="link">See every bundle</Link>
          </p>
        )}
      </section>
    </div>
  );
}
