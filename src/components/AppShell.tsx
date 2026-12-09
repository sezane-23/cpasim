"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { COMPANY } from "@/lib/catalog";
import { DAILY_GOAL_MIN, useStore } from "@/lib/store";

const NAV = [
  { href: "/", label: "Overview", icon: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></> },
  { href: "/desk", label: "Desk", icon: <><path d="M4 20h16" /><path d="M14.5 4.5l5 5L9 20H4v-5z" /></> },
  { href: "/findings", label: "Findings", icon: <path d="M5 21V4h11l-2 4 2 4H5" /> },
  { href: "/ledger", label: "Ledger", icon: <><path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z" /><path d="M4 17a3 3 0 0 1 3-3h11" /></> },
  { href: "/bank", label: "Question bank", icon: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></> },
];

function StudyRing({ min }: { min: number }) {
  const done = min >= DAILY_GOAL_MIN;
  const c = 94.2;
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r="15" fill="none" stroke="var(--color-line2)" strokeWidth="4" />
      {min > 0 && <circle cx="18" cy="18" r="15" fill="none" stroke={done ? "#2BB52B" : "var(--color-ink)"} strokeWidth="4" strokeLinecap="round"
        strokeDasharray={`${Math.min(1, min / DAILY_GOAL_MIN) * c} ${c}`} transform="rotate(-90 18 18)" />}
    </svg>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const st = useStore();
  const [menu, setMenu] = useState(false);
  const due = st.openFindings.length + st.dueReviews.length;

  return (
    <div className="mx-auto flex min-h-screen max-w-[1400px] flex-col gap-4 p-4 md:p-6">
      <header className="card flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-[13px] font-semibold text-white">TB</span>
          <span className="font-display text-[17px] font-semibold">Trial Balance</span>
        </Link>
        <span className="chip hidden sm:inline-flex">{st.s.mode === "learn" ? `${COMPANY} · US GAAP` : "Halden group"} · CFO</span>

        <div className="ml-auto flex items-center gap-6">
          <div className="flex items-center gap-2" title="Active study time today">
            <StudyRing min={st.todayMin} />
            <div className="leading-tight">
              <div className="text-[15px] font-semibold"><span>{st.todayMin}</span><span className="text-muted font-normal">/{DAILY_GOAL_MIN} min</span></div>
              <div className="text-[12px] text-muted">{st.weekMin} min this week</div>
            </div>
          </div>
          <div className="w-32" title="Open findings and overdue reviews raise audit risk">
            <div className="flex items-baseline justify-between text-[12px] text-muted"><span>Audit risk</span><span className="text-[15px] font-semibold text-ink">{st.auditRisk}</span></div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line2">
              <div className="h-full rounded-full bg-orange transition-all" style={{ width: `${st.auditRisk}%` }} />
            </div>
          </div>
          <div className="relative">
            <button className="btn btn-ghost h-9 w-9 p-0" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" /></svg>
            </button>
            {menu && (
              <div className="card absolute right-0 top-11 z-20 w-60 bg-paper p-2 text-sm shadow-lg" onMouseLeave={() => setMenu(false)}>
                <div className="px-3 pt-1 pb-1 text-[11px] uppercase tracking-wider text-faint">Study mode</div>
                {([["all", "Learn all", "Everything open, as a business inbox"], ["learn", "Learning", "Paced from scratch, chapters mixed"]] as const).map(([m, label, hint]) => {
                  const on = (st.s.mode ?? "all") === m;
                  return (
                    <button key={m} aria-pressed={on} className={`block w-full rounded-lg px-3 py-2 text-left hover:bg-card ${on ? "font-semibold" : ""}`}
                      onClick={() => { st.setMode(m); setMenu(false); }}>
                      {on ? "● " : "○ "}{label}<span className="block text-[12px] font-normal text-muted">{hint}</span>
                    </button>
                  );
                })}
                <div className="my-1 border-t border-line" />
                <Link href="/signin" className="block rounded-lg px-3 py-2 hover:bg-card" onClick={() => setMenu(false)}>Sign in</Link>
                <div className="my-1 border-t border-line" />
                <div className="px-3 pt-1 pb-1 text-[11px] uppercase tracking-wider text-faint">Testing tools</div>
                <button className="block w-full rounded-lg px-3 py-2 text-left hover:bg-card" onClick={() => st.skipDays(1)}>Skip ahead 1 day</button>
                <button className="block w-full rounded-lg px-3 py-2 text-left hover:bg-card" onClick={() => st.skipDays(7)}>Skip ahead 7 days</button>
                <button className="block w-full rounded-lg px-3 py-2 text-left text-orange-ink hover:bg-card"
                  onClick={() => { if (window.confirm("Erase all progress on this device?")) { st.reset(); setMenu(false); } }}>
                  Reset progress
                </button>
                {st.s.offsetDays > 0 && <div className="px-3 pb-1 text-[12px] text-muted">Clock is {st.s.offsetDays} day{st.s.offsetDays > 1 ? "s" : ""} ahead</div>}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 md:flex-row">
        <nav aria-label="Main" className="card flex shrink-0 gap-1 overflow-x-auto p-2 md:w-52 md:flex-col">
          {NAV.map((n) => {
            const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition-colors ${active ? "bg-ink text-white" : "text-muted hover:bg-paper hover:text-ink"}`}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">{n.icon}</svg>
                <span className="whitespace-nowrap">{n.label}</span>
                {n.href === "/findings" && due > 0 && (
                  <span className={`ml-auto rounded-full px-2 text-[12px] ${active ? "bg-white/20" : "bg-orange text-white"}`}>{due}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <main className="min-w-0 flex-1">{st.ready ? children : <div className="card h-64 animate-pulse" />}</main>
      </div>
    </div>
  );
}
