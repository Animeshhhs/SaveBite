"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/auth.store";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading, init } = useAuth();
  useEffect(() => { init(); }, [init]);
  useEffect(() => {
    if (!loading && (!user || user.role !== "ADMIN")) router.replace("/login");
  }, [loading, user, router]);
  if (loading || !user || user.role !== "ADMIN") return <main className="max-w-7xl mx-auto p-8">Loading admin area…</main>;
  return <main className="max-w-7xl mx-auto p-8">{children}</main>;
}
