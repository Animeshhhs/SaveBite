"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api/api";
import { useAuth } from "@/store/auth.store";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { if (user?.token) adminApi.stats(user.token).then(setStats).catch((e) => setError(e.message)); }, [user?.token]);
  return <><h1 className="page-title mb-6">Admin dashboard</h1>{error && <p role="alert">{error}</p>}
    {stats && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(stats).map(([key, value]) => <section className="card" key={key}><p className="text-sm text-muted">{key.replace(/([A-Z])/g, " $1")}</p><p className="text-2xl font-bold">{value}</p></section>)}</div>}
    <nav className="flex gap-4 mt-8"><Link className="link" href="/admin/users">Manage users</Link><Link className="link" href="/admin/bundles">Manage bundles</Link><Link className="link" href="/admin/issues">Issue reports</Link></nav></>;
}
