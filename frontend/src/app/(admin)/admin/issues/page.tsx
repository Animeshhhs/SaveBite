"use client";

import { formatDate, formatTime } from "@/lib/format";
import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api/api";
import { useAuth } from "@/store/auth.store";

type Issue = { issueId: string; type: string; status: string; description: string; createdAt: string };
export default function AdminIssuesPage() {
  const { user } = useAuth(); const [issues, setIssues] = useState<Issue[]>([]); const [error, setError] = useState("");
  useEffect(() => { if (user?.token) adminApi.issues(user.token).then(setIssues).catch((e) => setError(e.message)); }, [user?.token]);
  return <><h1 className="page-title mb-6">Issue reports</h1>{error && <p role="alert">{error}</p>}<div className="space-y-3">{issues.map((issue) => <section className="card" key={issue.issueId}><div className="flex justify-between"><strong>{issue.type}</strong><span>{issue.status}</span></div><p className="my-2">{issue.description}</p><time className="text-sm text-muted">{`${formatDate(issue.createdAt)}, ${formatTime(issue.createdAt)}`}</time></section>)}</div></>;
}
