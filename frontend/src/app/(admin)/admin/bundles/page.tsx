"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api/api";
import { useAuth } from "@/store/auth.store";

type Bundle = { postingId: string; title: string; status: string; seller?: { name: string } };
export default function AdminBundlesPage() {
  const { user } = useAuth(); const [bundles, setBundles] = useState<Bundle[]>([]); const [error, setError] = useState("");
  async function refresh(token: string) { try { setBundles(await adminApi.bundles(token)); } catch (e) { setError((e as Error).message); } }
  useEffect(() => { if (user?.token) void refresh(user.token); }, [user?.token]);
  async function remove(bundle: Bundle) { if (!user?.token) return; try { await adminApi.removeBundle(bundle.postingId, user.token); await refresh(user.token); } catch (e) { setError((e as Error).message); } }
  return <><h1 className="page-title mb-6">Bundles</h1>{error && <p role="alert">{error}</p>}<div className="space-y-3">{bundles.map((bundle) => <section className="card flex items-center justify-between gap-4" key={bundle.postingId}><div><h2 className="font-semibold">{bundle.title}</h2><p>{bundle.seller?.name} · {bundle.status}</p></div>{bundle.status !== "CANCELLED" && <button className="btn btn-secondary" onClick={() => void remove(bundle)}>Remove</button>}</section>)}</div></>;
}
