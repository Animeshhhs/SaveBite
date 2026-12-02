"use client";

import { formatPrice } from "@/lib/format";
import Link from "next/link";
import { useState, useEffect } from "react";
import { bundlesApi } from "@/lib/api/api";
import BundleImage from "@/components/BundleImage";
import FoodMark from "@/components/FoodMark";
import type { BundlePosting } from "@/lib/api/types";

export default function BundlesPage() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [bundles, setBundles] = useState<BundlePosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    bundlesApi.list().then((data) => {
      setBundles(data.content || []);
      setLoading(false);
    }).catch(() => {
      setError("Failed to load bundles. Please try again.");
      setLoading(false);
    });
  }, []);

  const filtered = bundles.filter((b) => {
    const title = (b.title || "").toLowerCase();
    const seller = (b.seller?.name || "").toLowerCase();
    const matchSearch = title.includes(search.toLowerCase()) || seller.includes(search.toLowerCase());
    const cat = b.category?.name || "";
    const loc = (b.seller?.locationText || "").toLowerCase();
    const matchLocation = !location || loc.includes(location.toLowerCase());
    return matchSearch && matchLocation && (category === "All" || cat === category) && (!vegOnly || b.foodType === "VEG");
  });

  const categoryNames = ["All", ...Array.from(new Set(bundles.map((b) => b.category?.name).filter((n): n is string => !!n)))];

  if (loading) {
    return <div className="page"><p>Loading bundles...</p></div>;
  }

  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error" role="alert">{error}</div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Browse Bundles</h1>
        <p className="page-subtitle">Save food from going to waste and get great deals</p>
      </div>

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="input" placeholder="Search bundles..." style={{ flex: 2, minWidth: "200px" }} aria-label="Search bundles" />
        <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="input" placeholder="City or area, e.g. Patna" style={{ flex: 1, minWidth: "150px" }} aria-label="Filter by location" />
      </div>

      <div className="filters mt-4">
        <button type="button" onClick={() => setVegOnly(!vegOnly)} aria-pressed={vegOnly} className={`filter-btn veg-filter ${vegOnly ? "active" : ""}`}>
          <FoodMark type="VEG" /> Veg only
        </button>
        {categoryNames.map((c) => (
          <button key={c} onClick={() => setCategory(c)} className={`filter-btn ${category === c ? "active" : ""}`}>{c}</button>
        ))}
      </div>

      <div className="grid grid-3 mt-6">
        {filtered.map((b) => {
          const available = b.quantityTotal - b.quantityReserved;
          const discounted = b.discountPct > 0 ? Math.round(b.priceCents * (1 - b.discountPct / 100)) : b.priceCents;
          return (
            <Link key={b.postingId} href={`/bundles/${b.postingId}`} className="bundle-card">
              <BundleImage bundle={b} className="bundle-image" />
              <div className="bundle-content">
                <div className="bundle-title"><FoodMark type={b.foodType} /> {b.title}</div>
                <div className="bundle-seller">
                  {b.seller?.name}
                  {b.seller?.locationText && <span style={{ marginLeft: "0.25rem" }}>{"\u2022"} {b.seller.locationText}</span>}
                </div>
                <div className="bundle-badges">
                  <span className="badge badge-primary">{available} available</span>
                  {b.discountPct > 0 && <span className="badge badge-warning">{b.discountPct}% off</span>}
                </div>
                <div className="bundle-footer">
                  <div>
                    <span className="bundle-price">{formatPrice(discounted)}</span>
                    {b.discountPct > 0 && <span className="bundle-original-price">{formatPrice(b.priceCents)}</span>}
                  </div>
                  <span className="btn btn-primary btn-sm">View</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          {bundles.length === 0
            ? "No bundles are currently available. Check back soon!"
            : "No bundles found matching your search."}
        </div>
      )}
    </div>
  );
}
