"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuth } from "@/store/auth.store";
import Brand from "@/components/Brand";
import ReadAloud from "@/components/ReadAloud";

const LINKS = {
  ADMIN: [
    ["/admin", "Overview"],
    ["/admin/users", "Users"],
    ["/admin/bundles", "Bundles"],
    ["/admin/issues", "Issues"],
  ],
  SELLER: [
    ["/dashboard", "Dashboard"],
    ["/my-bundles", "Bundles"],
    ["/analytics", "Analytics"],
    ["/insights", "Insights"],
    ["/issues", "Issues"],
  ],
  ORG_ADMIN: [
    ["/home", "Dashboard"],
    ["/bundles", "Browse"],
    ["/reservations", "Reservations"],
    ["/gamification", "Achievements"],
  ],
  GUEST: [
    ["/#map", "Food map"],
    ["/bundles", "Bundles"],
    ["/#how", "How it works"],
    ["/impact", "Impact"],
  ],
} as const;

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { user, init, logout } = useAuth();

  useEffect(() => { init(); }, [init]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = LINKS[user?.role ?? "GUEST"];
  const close = () => setOpen(false);

  const items = links.map(([href, label]) => {
    const active = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        onClick={close}
        className={active ? "active" : undefined}
        aria-current={active ? "page" : undefined}
      >
        {label}
      </Link>
    );
  });

  return (
    <header className={`site-header ${scrolled || open ? "is-scrolled" : ""}`}>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <div className="site-header-row">
        <Brand />

        <div className="header-actions">
          <nav className="nav" aria-label="Main navigation">{items}</nav>
          <ReadAloud />
          {user ? (
            <button onClick={logout} className="btn btn-secondary header-auth" title={user.email}>
              Log out
            </button>
          ) : (
            <>
              <Link href="/login" className="btn btn-secondary header-auth">Log in</Link>
              <Link href="/register" className="btn btn-primary header-auth">Sign up</Link>
            </>
          )}
          <button
            type="button"
            className="btn btn-primary menu"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="site-menu"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {open && (
        <nav id="site-menu" className="menu-sheet" aria-label="Menu">
          {items}
          <div className="menu-sheet-auth">
            {user ? (
              <button onClick={() => { logout(); close(); }} className="btn btn-secondary">
                Log out
              </button>
            ) : (
              <>
                <Link href="/login" onClick={close} className="btn btn-secondary">Log in</Link>
                <Link href="/register" onClick={close} className="btn btn-primary">Sign up</Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
