"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CHAPTERS, EVENTS, TYPES } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import type { ChapterKey, EventType } from "@/lib/types";

export default function BankPage() {
  const { s } = useStore();
  const [ch, setCh] = useState<ChapterKey | "">("");
  const [ty, setTy] = useState<EventType | "">("");
  const [q, setQ] = useState("");

  const rows = useMemo(() => EVENTS.filter((e) =>
    (!ch || e.chapter === ch) && (!ty || e.type === ty) &&
    (!q || (e.title + " " + e.text).toLowerCase().includes(q.toLowerCase()))), [ch, ty, q]);

  const status = (id: string) => {
    const c = s.cards[id];
    if (c?.mastered) return { label: "Mastered", cls: "border-mint text-mint-ink" };
    if (s.findings.some((f) => f.eid === id && !f.closedAt)) return { label: "Finding", cls: "border-orange-soft text-orange-ink" };
    if (s.results[id]) return { label: "Booked", cls: "" };
    return { label: "Not started", cls: "opacity-60" };
  };

  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold">Question bank</h1>
          <p className="text-[13px] text-muted">{EVENTS.length} Halden events. Click any one to practice it without affecting progress.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input className="input w-48" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search events" />
          <select className="input w-52" value={ch} onChange={(e) => setCh(e.target.value as ChapterKey | "")} aria-label="Chapter">
            <option value="">All chapters</option>
            {(Object.keys(CHAPTERS) as ChapterKey[]).map((k) => <option key={k} value={k}>{CHAPTERS[k]}</option>)}
          </select>
          <select className="input w-44" value={ty} onChange={(e) => setTy(e.target.value as EventType | "")} aria-label="Type">
            <option value="">All types</option>
            {(Object.keys(TYPES) as EventType[]).map((k) => <option key={k} value={k}>{TYPES[k]}</option>)}
          </select>
        </div>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-[14px]">
          <thead><tr className="border-b border-line text-left text-[12px] text-muted"><th className="py-2 font-medium">ID</th><th className="font-medium">Event</th><th className="font-medium">Chapter</th><th className="font-medium">Type</th><th className="font-medium">Status</th></tr></thead>
          <tbody>
            {rows.map((e) => {
              const st = status(e.id);
              return (
                <tr key={e.id} className="border-b border-line/60">
                  <td className="py-2 pr-3 text-muted">{e.id}</td>
                  <td className="pr-3 font-medium"><Link className="hover:underline" href={`/practice/${e.id}`}>{e.title}</Link>{e.variable && <span className="ml-2 text-[12px] font-normal text-muted">new numbers</span>}</td>
                  <td className="pr-3 text-muted">{CHAPTERS[e.chapter]}</td>
                  <td className="pr-3"><span className="chip">{TYPES[e.type]}</span></td>
                  <td><span className={`chip ${st.cls}`}>{st.label}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="py-6 text-center text-muted">No events match.</p>}
      </div>
    </section>
  );
}
