"use client";

import Link from "next/link";
import { CHAPTERS, KINDS, eventById } from "@/lib/catalog";
import { dateKey } from "@/lib/plan";
import { DAY, MASTERY_STREAK, REVIEW_INTERVALS } from "@/lib/schedule";
import { useStore } from "@/lib/store";

const STAGES = ["Booked", "Reviewed once", "Reviewed twice", "Solid"] as const;

export default function FindingsPage() {
  const { s, now, openFindings, dueReviews } = useStore();
  const today = dateKey(now);
  const cards = Object.values(s.cards);
  const upcoming = cards.filter((c) => !c.mastered && c.due > now && c.due < Number.MAX_SAFE_INTEGER).sort((a, b) => a.due - b.due);
  const mastered = cards.filter((c) => c.mastered).length;
  const closed = s.findings.filter((f) => f.closedAt).length;
  const stageCount = STAGES.map((_, i) => cards.filter((c) => !c.mastered && Math.min(c.streak, 3) === i).length);

  return (
    <div className="flex flex-col gap-4">
      <section className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h1 className="text-[20px] font-semibold">Audit findings & reviews</h1>
          <p className="text-[14px] text-muted">Everything here is served on the Desk as part of each day&apos;s plan.</p>
        </div>
        <Link href="/desk" className="btn">Go to today&apos;s plan</Link>
      </section>

      <section className="grid gap-4 md:grid-cols-5">
        {STAGES.map((l, i) => (
          <div key={l} className="card p-4"><div className="eyebrow">{l}</div><div className="mt-1 font-display text-[26px] font-semibold">{stageCount[i]}</div></div>
        ))}
        <div className="card border-mint p-4"><div className="eyebrow">Mastered</div><div className="mt-1 font-display text-[26px] font-semibold">{mastered}</div></div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <div className="flex items-baseline justify-between"><h2 className="text-[16px] font-semibold">Open findings</h2><span className="text-[13px] text-muted">{closed} closed so far</span></div>
          {openFindings.length === 0 ? <p className="mt-2 text-[14px] text-muted">None open. Clean books.</p> : (
            <ul className="mt-3 flex flex-col gap-2">
              {openFindings.map((f) => {
                const e = eventById(f.eid);
                return (
                  <li key={f.id} className="flex items-center justify-between gap-3 rounded-xl bg-paper px-3 py-2.5 text-[14px]">
                    <div className="min-w-0"><div className="truncate font-medium">{e?.title}</div><div className="text-[12px] text-muted">{f.id} · {e && CHAPTERS[e.chapter]}</div></div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="flex gap-1">
                        {f.blind && <span className="chip border-ink bg-ink text-white" title="Missed while sure">Blind spot</span>}
                        <span className="chip border-orange-soft text-orange-ink">{KINDS[f.kind].label}</span>
                      </span>
                      <span className="text-[12px] text-muted">{dateKey(f.openedAt) === today ? "Fix tomorrow" : "Fix today"}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card p-5">
          <div className="flex items-baseline justify-between"><h2 className="text-[16px] font-semibold">Review schedule</h2><span className="text-[13px] text-muted">{dueReviews.length} due now</span></div>
          {upcoming.length === 0 && dueReviews.length === 0 ? <p className="mt-2 text-[14px] text-muted">Book events on the Desk and they&apos;ll come back here on schedule.</p> : (
            <ul className="mt-3 flex flex-col gap-1.5 text-[14px]">
              {upcoming.slice(0, 12).map((c) => (
                <li key={c.eid} className="flex justify-between gap-2"><span className="truncate">{eventById(c.eid)?.title}</span><span className="shrink-0 text-muted">in {Math.max(1, Math.ceil((c.due - now) / DAY))} d · {STAGES[Math.min(c.streak, 3)]}</span></li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-[12px] text-muted">Returns at {REVIEW_INTERVALS.join(" / ")} days, with new numbers where the event allows. A miss reopens it as a finding, then it returns 2 days after it&apos;s fixed. Mastered = {MASTERY_STREAK} clean returns in a row, one after 60+ days.</p>
        </section>
      </div>
    </div>
  );
}
