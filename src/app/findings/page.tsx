"use client";

import { useState } from "react";
import { EventPlayer } from "@/components/EventPlayer";
import { KINDS, eventById } from "@/lib/catalog";
import { DAY, MASTERY_STREAK, REVIEW_INTERVALS } from "@/lib/schedule";
import { useStore } from "@/lib/store";

type Item = { key: string; eid: string; mode: "fix" | "review"; label: string; sub: string };

export default function FindingsPage() {
  const { s, now, openFindings, dueReviews } = useStore();
  const items: Item[] = [
    ...openFindings.map((f) => ({ key: f.id, eid: f.eid, mode: "fix" as const, label: f.id, sub: KINDS[f.kind].label })),
    ...dueReviews.map((eid) => ({ key: `R-${eid}`, eid, mode: "review" as const, label: "Review due", sub: `Return ${(s.cards[eid]?.step ?? 0) + 1} of ${REVIEW_INTERVALS.length}` })),
  ];
  const [sel, setSel] = useState<string | null>(null);
  const [pinned, setPinned] = useState<Item | null>(null);
  const active = pinned ?? items.find((i) => i.key === sel) ?? items[0];
  const ev = active ? eventById(active.eid) : undefined;

  const upcoming = Object.values(s.cards).filter((c) => !c.mastered && c.due > now && c.due < Number.MAX_SAFE_INTEGER).sort((a, b) => a.due - b.due);
  const mastered = Object.values(s.cards).filter((c) => c.mastered).length;
  const closed = s.findings.filter((f) => f.closedAt).length;

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
      <section className="order-2 flex flex-col gap-4 lg:order-none">
        <div className="card p-4">
          <h2 className="text-[16px] font-semibold">Due now</h2>
          {items.length === 0 && <p className="mt-2 text-[14px] text-muted">Nothing open. Clean books.</p>}
          <ul className="mt-2 flex flex-col gap-1.5">
            {items.map((i) => {
              const e = eventById(i.eid);
              return (
                <li key={i.key}>
                  <button onClick={() => { setPinned(null); setSel(i.key); }}
                    className={`w-full rounded-xl border px-3 py-2.5 text-left ${active?.key === i.key ? "border-ink bg-paper" : "border-transparent hover:bg-paper"}`}>
                    <div className="flex items-center justify-between text-[12px] text-muted">
                      <span>{i.label}</span>
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: i.mode === "fix" ? "var(--color-orange)" : "#111" }} />
                    </div>
                    <div className="mt-0.5 text-[14px] font-medium">{e?.title}</div>
                    <div className="mt-1"><span className="chip">{i.sub}</span></div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="card p-4 text-[14px]">
          <h2 className="text-[16px] font-semibold">Review cycle</h2>
          <dl className="mt-2 grid grid-cols-2 gap-y-1">
            <dt className="text-muted">Findings closed</dt><dd className="num">{closed}</dd>
            <dt className="text-muted">Mastered</dt><dd className="num">{mastered}</dd>
            <dt className="text-muted">Scheduled</dt><dd className="num">{upcoming.length}</dd>
          </dl>
          {upcoming.length > 0 && (
            <ul className="mt-3 flex flex-col gap-1 border-t border-line pt-3">
              {upcoming.slice(0, 6).map((c) => (
                <li key={c.eid} className="flex justify-between gap-2"><span className="truncate">{eventById(c.eid)?.title}</span><span className="shrink-0 text-muted">in {Math.ceil((c.due - now) / DAY)} d</span></li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[12px] text-muted">Returns at {REVIEW_INTERVALS.join(" / ")} days. A miss reopens it at 2 days. Mastered = {MASTERY_STREAK} clean in a row, one after 60+ days.</p>
        </div>
      </section>

      {active && ev ? (
        <EventPlayer key={active.key} ev={ev} mode={active.mode} onAttempt={() => setPinned(active)} onDone={() => { setPinned(null); setSel(null); }} />
      ) : (
        <div className="card grid place-items-center p-10 text-center">
          <div><h2 className="text-[20px] font-semibold">No findings</h2><p className="mt-1 text-muted">Misses land here, and booked events come back here for review.</p></div>
        </div>
      )}
    </div>
  );
}
