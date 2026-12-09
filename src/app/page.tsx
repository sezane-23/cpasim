"use client";

import Link from "next/link";
import { CHAPTERS, COMPANY, EVENTS, KINDS, TRAP_CATS, eventById } from "@/lib/catalog";
import { DAY } from "@/lib/schedule";
import { emptyDay, estMinutes, todaysTasks } from "@/lib/plan";
import { useStore } from "@/lib/store";
import type { ChapterKey } from "@/lib/types";

function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="card p-4">
      <div className="eyebrow">{label}</div>
      <div className="mt-1 font-display text-[28px] font-semibold">{value}</div>
      {sub && <div className="text-[13px] text-muted">{sub}</div>}
    </div>
  );
}

export default function OverviewPage() {
  const { s, now, targets, openFindings, dueReviews } = useStore();
  const left = todaysTasks(s, now, targets).length;
  const doneToday = (() => { const d = s.daily[targets.day] ?? emptyDay(); return d.fresh + d.reviews + d.fixes; })();
  const answered = Object.keys(s.results).length;
  const clean = Object.values(s.results).filter((r) => r === "clean").length;
  const mastered = Object.values(s.cards).filter((c) => c.mastered).length;

  const byCh = (Object.keys(CHAPTERS) as ChapterKey[]).map((c) => {
    const evs = EVENTS.filter((e) => e.chapter === c);
    const done = evs.filter((e) => s.results[e.id]).length;
    const miss = evs.filter((e) => s.results[e.id] === "finding").length;
    return { c, total: evs.length, done, miss };
  });

  // confidence calls in the last 7 days
  const calls = (s.calls ?? []).filter((c) => c.at > now - 7 * DAY);
  const blind = calls.filter((c) => c.sure && !c.ok);
  const lucky = calls.filter((c) => !c.sure && c.ok);
  const sureCalls = calls.filter((c) => c.sure);
  const blindCh: Record<string, number> = {};
  for (const c of blind) { const ch = eventById(c.eid)?.chapter; if (ch) blindCh[ch] = (blindCh[ch] ?? 0) + 1; }
  const topBlind = Object.entries(blindCh).sort((a, b) => b[1] - a[1])[0];

  const traps = TRAP_CATS.map(([cat, label]) => ({ label, n: s.traps.filter((t) => KINDS[t.kind].cat === cat).length }));
  const maxTrap = Math.max(1, ...traps.map((t) => t.n));

  return (
    <div className="flex flex-col gap-4">
      <section className="card flex flex-wrap items-end justify-between gap-4 p-6">
        <div>
          <div className="eyebrow">{COMPANY} · Year 1 close</div>
          <h1 className="mt-1 text-[30px] font-semibold leading-tight">{answered === 0 ? "Welcome to your first day, CFO." : "Back at the desk."}</h1>
          <p className="mt-1 max-w-[60ch] text-muted">Every event is a real transaction at Halden. Book it right and it posts to the ledger. Miss it and it becomes an audit finding that comes back until it sticks.</p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <div className="text-[14px] text-muted">
            Today: {targets.fixes} to fix · {targets.reviews} reviews · {targets.fresh} new · about {estMinutes(targets.fixes, targets.reviews, targets.fresh)} min
          </div>
          {left > 0 ? (
            <Link href="/desk" className="btn">{doneToday ? `Continue today's plan (${left} left)` : "Start today's plan"}</Link>
          ) : (
            <Link href="/desk" className="btn btn-ghost">Today&apos;s plan is done</Link>
          )}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Events booked" value={`${answered}/${EVENTS.length}`} sub={`${Math.round((answered / EVENTS.length) * 100)}% of the casebook`} />
        <Stat label="Clean on first try" value={answered ? `${Math.round((clean / answered) * 100)}%` : "—"} sub={`${clean} clean`} />
        <Stat label="Open findings" value={openFindings.length} sub={`${dueReviews.length} reviews due`} />
        <Stat label="Mastered" value={mastered} sub="3 clean returns incl. a 60+ day gap" />
      </section>

      {calls.length > 0 && (
        <section className="card flex flex-wrap items-center gap-x-8 gap-y-2 p-5 text-[14px]">
          <h2 className="text-[16px] font-semibold">Confidence this week</h2>
          <span><strong className="text-orange-ink">{blind.length}</strong> blind spot{blind.length === 1 ? "" : "s"}{topBlind ? `, mostly ${CHAPTERS[topBlind[0] as ChapterKey]}` : ""}</span>
          <span><strong>{lucky.length}</strong> lucky guess{lucky.length === 1 ? "" : "es"}</span>
          <span>Right when sure: <strong>{sureCalls.length ? `${Math.round((sureCalls.filter((c) => c.ok).length / sureCalls.length) * 100)}%` : "—"}</strong></span>
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="card p-5">
          <h2 className="text-[16px] font-semibold">Progress by chapter</h2>
          <ul className="mt-3 flex flex-col gap-2.5">
            {byCh.map((r) => (
              <li key={r.c} className="grid grid-cols-[180px_1fr_56px] items-center gap-3 text-[14px]">
                <span className="truncate">{CHAPTERS[r.c]}</span>
                <span className="flex h-2 overflow-hidden rounded-full bg-line2">
                  <span className="h-full bg-ink" style={{ width: `${((r.done - r.miss) / r.total) * 100}%` }} />
                  <span className="h-full bg-orange" style={{ width: `${(r.miss / r.total) * 100}%` }} />
                </span>
                <span className="num text-muted">{r.done}/{r.total}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="text-[16px] font-semibold">Where the traps get you</h2>
          {s.traps.length === 0 ? (
            <p className="mt-2 text-[14px] text-muted">No misses yet. Each wrong answer is tagged by the kind of mistake, so patterns show up here.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2.5 text-[14px]">
              {traps.map((t) => (
                <li key={t.label}>
                  <div className="flex justify-between"><span>{t.label}</span><span className="num text-muted">{t.n}</span></div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line2"><div className="h-full bg-orange" style={{ width: `${(t.n / maxTrap) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
