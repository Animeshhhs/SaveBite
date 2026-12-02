"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api/api";
import { useAuth } from "@/store/auth.store";

type AdminUser = { userId: string; email: string; role: string; enabled: boolean };
export default function AdminUsersPage() {
  const { user } = useAuth(); const [users, setUsers] = useState<AdminUser[]>([]); const [error, setError] = useState("");
  async function refresh(token: string) { try { setUsers(await adminApi.users(token)); } catch (e) { setError((e as Error).message); } }
  useEffect(() => { if (user?.token) void refresh(user.token); }, [user?.token]);
  async function toggle(account: AdminUser) { if (!user?.token) return; try { await adminApi.setUserEnabled(account.userId, !account.enabled, user.token); await refresh(user.token); } catch (e) { setError((e as Error).message); } }
  return <><h1 className="page-title mb-6">Users</h1>{error && <p role="alert">{error}</p>}<div className="overflow-x-auto"><table className="w-full text-left"><thead><tr><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead><tbody>{users.map((account) => <tr key={account.userId} className="border-t"><td className="py-3">{account.email}</td><td>{account.role}</td><td>{account.enabled ? "Enabled" : "Disabled"}</td><td><button className="btn btn-secondary" onClick={() => void toggle(account)}>{account.enabled ? "Disable" : "Enable"}</button></td></tr>)}</tbody></table></div></>;
}
