"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logout } from "@/lib/api";
import HexagonLogo from "./HexagonLogo";

const icons = {
  dashboard: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>,
  complaints: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>,
  analytics: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>,
  out: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M10 4H4v16h6M15 8l4 4-4 4M19 12H9"/></svg>,
  chevron: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>,
};

const links: Array<{ href: string; label: string; icon: React.ReactNode; staffOnly?: boolean }> = [
  { href: "/dashboard", label: "Dashboard", icon: icons.dashboard },
  { href: "/complaints", label: "Complaints", icon: icons.complaints },
  { href: "/analytics", label: "Analytics", icon: icons.analytics, staffOnly: true },
  { href: "/agent", label: "AI Agent", icon: icons.complaints, staffOnly: true },
];

export default function Sidebar({ username, role }: { username: string; role: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [shut, setShut] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isStaff = role === "staff";

  const wait = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const sb = document.getElementById("sb");
      if (sb?.matches(":hover") || sb?.querySelector(":focus-visible")) {
        wait();
      } else {
        setShut(true);
      }
    }, 5000);
  };

  useEffect(() => {
    wait();
  }, []);

  const reopen = () => {
    setShut(false);
    wait();
  };

  const toggleMin = () => {
    document.body.classList.toggle("min");
  };

  const signOut = async () => {
    await logout();
    router.push("/login");
    router.refresh();
  };

  const initials = username.slice(0, 2).toUpperCase();

  return (
    <>
      <aside
        className="sb"
        id="sb"
        onPointerLeave={wait}
        onPointerMove={wait}
        onClick={wait}
        onKeyDown={wait}
        onFocus={() => { if (!shut) wait(); }}
      >
        <Link href="/dashboard" className="brand" style={{ gap: 10 }}>
          <HexagonLogo size={30} />
          <span>Resolve</span>
        </Link>
        <nav>
          {links.map((l) => {
            if (l.staffOnly && !isStaff) return null;
            return (
              <Link
                key={l.href}
                href={l.href}
                title={l.label}
                className={pathname.startsWith(l.href) ? "on" : ""}
              >
                {l.icon}
                <span>{l.label}</span>
              </Link>
            );
          })}
        </nav>
        <div style={{ marginTop: "auto", display: "grid", gap: 4 }}>
          <small className="mu" style={{ padding: "0 10px" }}>{role === "staff" ? "Staff" : "Student"}</small>
          <button className="out" title="Sign out" onClick={signOut}>
            {icons.out}
            <span>Sign out</span>
          </button>
        </div>
        <button id="tg" aria-label="Collapse sidebar" onClick={toggleMin}>
          {icons.chevron}
          <span>Collapse</span>
        </button>
      </aside>
    </>
  );
}
