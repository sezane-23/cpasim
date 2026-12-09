"use client";

import Link from "next/link";
import { useState } from "react";
import { EventPlayer } from "@/components/EventPlayer";
import { CHAPTERS, eventFor } from "@/lib/catalog";
import { ENTITIES, senderOf, subjectOf } from "@/lib/entities";
import { REVIEW_CAP, daysAway, emptyDay, estMinutes, learnAll, queueFor, todaysTasks, type Task } from "@/lib/plan";
import { DAY } from "@/lib/schedule";
import { useStore } from "@/lib/store";

type Current = Task & { visit: number };

export default function DeskPage() {
  const st = useStore();
  const { s, now, targets } = st;
  const tasks = todaysTasks(s, now, targets);
  const [pinned, setPinned] = useState<Current | null>(null);
  const [open, setOpen] = useState<Task | null>(null);
  const inbox = learnAll(s);
  const chosen = open && tasks.find((t) => t.eid === open.eid && t.mode === open.mode);
  const next = inbox ? chosen : tasks[0];
  const current: Current | null = pinned ?? (next ? { ...next, visit: s.visits[next.eid] ?? 0 } : null);
  const ev = current ? eventFor(current.eid, current.visit) : undefined;

  const done = s.daily[targets.day] ?? emptyDay();
  const planned = done.fresh + done.reviews + done.fixes + tasks.length;
  const finished = done.fresh + done.reviews + done.fixes;
  const left = { fix: tasks.filter((t) => t.mode === "fix").length, review: tasks.filter((t) => t.mode === "review").length, fresh: tasks.filter((t) => t.mode === "first").length };
  const away = daysAway(s, now);
  const backlog = Math.max(0, st.dueReviews.length - left.review);

  return (
    <div className="flex flex-col gap-4">
      {away >= 2 && finished === 0 && (
        <section className="card border-ink/20 bg-paper p-5">
          <h2 className="text-[18px] font-semibold">Welcome back.</h2>
          <p className="mt-1 text-[14px] text-muted">
            You were away {away} days.{" "}
            {st.dueReviews.length > REVIEW_CAP
              ? `${st.dueReviews.length} reviews piled up, so they're spread out: ${REVIEW_CAP} a day over the next ${Math.ceil(st.dueReviews.length / REVIEW_CAP)} days. `
              : st.dueReviews.length ? `${st.dueReviews.length} review${st.dueReviews.length === 1 ? " is" : "s are"} waiting. ` : ""}
            Today is a normal day: about {estMinutes(left.fix, left.review, left.fresh)} minutes.
          </p>
        </section>
      )}

      <section className="card flex flex-wrap items-center gap-x-6 gap-y-3 p-5">
        <div>
          <div className="eyebrow">Today&apos;s plan</div>
          <div className="mt-1 text-[15px]">
            <strong>{targets.fixes}</strong> to fix · <strong>{targets.reviews}</strong> reviews · <strong>{targets.fresh}</strong> new
            <span className="text-muted"> · about {estMinutes(targets.fixes, targets.reviews, targets.fresh)} min</span>
          </div>
        </div>
        <div className="min-w-48 flex-1">
          <div className="flex justify-between text-[12px] text-muted"><span>{finished} of {planned} done</span>{backlog > 0 && <span>{backlog} more review{backlog === 1 ? "" : "s"} moved to the next few days</span>}</div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-line2"><div className="h-full rounded-full bg-ink transition-all" style={{ width: `${planned ? (finished / planned) * 100 : 100}%` }} /></div>
        </div>
      </section>

      {inbox && (current && ev ? (
        <div className="flex flex-col gap-3">
          <button className="self-start text-[14px] text-muted hover:text-ink" onClick={() => { setPinned(null); setOpen(null); }}>← Inbox</button>
          <EventPlayer key={`${current.eid}#${current.visit}#${current.mode}`} ev={ev} mode={current.mode} inbox
            doneLabel={tasks.some((t) => !(t.eid === current.eid && t.mode === current.mode)) ? "Next dealing" : "Back to inbox"}
            onAttempt={() => setPinned(current)}
            onDone={() => { const rest = tasks.filter((t) => !(t.eid === current.eid && t.mode === current.mode)); setPinned(null); setOpen(rest[0] ?? null); }} />
        </div>
      ) : (
        <>
          <Inbox tasks={tasks} onOpen={setOpen} />
          {tasks.length === 0 && <WrapUp />}
        </>
      ))}

      {!inbox && (current && ev ? (
        <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <EventPlayer key={`${current.eid}#${current.visit}#${current.mode}`} ev={ev} mode={current.mode}
            onAttempt={() => setPinned(current)} onDone={() => setPinned(null)} />
          <aside className="card h-fit p-4 text-[14px]">
            <h2 className="text-[15px] font-semibold">Up next</h2>
            <ol className="mt-2 flex flex-col gap-1.5">
              {tasks.filter((t) => !(t.eid === current.eid && t.mode === current.mode)).slice(0, 6).map((t) => {
                const e = eventFor(t.eid, 0);
                return (
                  <li key={`${t.mode}-${t.eid}`} className="flex items-center justify-between gap-2">
                    <span className="truncate">{t.mode === "first" ? CHAPTERS[e!.chapter] : e?.title}</span>
                    <span className={`chip shrink-0 ${t.mode === "fix" ? "border-orange-soft text-orange-ink" : ""}`}>{t.mode === "fix" ? "Fix" : t.mode === "review" ? "Review" : "New"}</span>
                  </li>
                );
              })}
              {tasks.length <= 1 && <li className="text-muted">Last one for today.</li>}
            </ol>
          </aside>
        </div>
      ) : (
        <WrapUp />
      ))}
    </div>
  );
}

const TAG = { fix: "Auditor", review: "Follow-up", first: "New" } as const;

/** Learn-all: today's dealings across the whole group, worked in any order. */
function Inbox({ tasks, onOpen }: { tasks: Task[]; onOpen: (t: Task) => void }) {
  const { s, targets, now } = useStore();
  const done = [...new Set((s.daily[targets.day] ?? emptyDay()).items ?? [])].map((k) => {
    const [mode, eid] = k.split(/:(.*)/) as [Task["mode"], string];
    return { eid, mode, done: true };
  });
  const rows = [...tasks.map((t) => ({ ...t, done: false })), ...done];
  const date = new Date(now).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  return (
    <section className="card p-2">
      <div className="flex items-center justify-between px-3 pb-2 pt-2">
        <div>
          <h1 className="text-[18px] font-semibold">Inbox</h1>
          <div className="text-[12px] text-muted">{date} · the whole group, every topic</div>
        </div>
        {tasks[0] && <button className="btn" onClick={() => onOpen(tasks[0])}>Open next</button>}
      </div>
      <ul className="flex flex-col">
        {rows.map((r) => {
          // a finished item already bumped its visit count, so show the version that was worked
          const e = eventFor(r.eid, Math.max(0, (s.visits[r.eid] ?? 0) - (r.done && r.mode !== "fix" ? 1 : 0)));
          const flagged = r.done && r.mode === "first" && s.results[r.eid] === "finding";
          if (!e) return null;
          const ent = ENTITIES[e.entity ?? "HSC"];
          return (
            <li key={`${r.mode}-${r.eid}-${r.done}`}>
              <button disabled={r.done} onClick={() => onOpen(r)}
                className={`grid w-full grid-cols-[20px_1fr_auto] items-start gap-3 rounded-xl px-3 py-2.5 text-left ${r.done ? "opacity-55" : "hover:bg-paper"}`}>
                <span aria-hidden className={`mt-1 grid h-4 w-4 place-items-center rounded-full border text-[10px] ${r.done ? "border-mint bg-mint/40 text-mint-ink" : r.mode === "fix" ? "border-orange" : "border-line2"}`}>{r.done ? "✓" : ""}</span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-x-2 text-[13px]">
                    <span className="font-semibold">{r.mode === "fix" ? "External auditor" : senderOf(e)}</span>
                    <span className="text-muted">{ent.short}{ent.framework !== "US GAAP" && ent.framework !== "Varies" ? ` · ${ent.framework}` : ""}</span>
                  </span>
                  <span className={`block truncate text-[14px] ${r.done ? "" : "text-ink"}`}>{r.mode === "first" ? subjectOf(e) : e.title}</span>
                </span>
                <span className={`chip shrink-0 ${(r.mode === "fix" && !r.done) || flagged ? "border-orange-soft text-orange-ink" : ""}`}>{flagged ? "Finding" : r.done ? "Done" : r.mode === "fix" && s.findings.some((f) => f.eid === r.eid && !f.closedAt && f.blind) ? "Blind spot" : TAG[r.mode]}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function WrapUp() {
  const { s, now, targets, todayMin, addFresh } = useStore();
  const d = s.daily[targets.day] ?? emptyDay();
  const total = d.fresh + d.reviews + d.fixes;
  const firstTry = d.fresh + d.reviews;
  const cleanFirst = Math.max(0, d.clean - d.fixes);
  const tomorrowEnd = new Date(new Date(now + DAY).toDateString()).getTime() + DAY;
  const dueTomorrow = Object.values(s.cards).filter((c) => !c.mastered && c.due < tomorrowEnd && c.due > now).length;
  const openedToday = s.findings.filter((f) => !f.closedAt && new Date(f.openedAt).toDateString() === new Date(now).toDateString()).length;
  const moreNew = queueFor(s).some((e) => !s.results[e.id]);

  return (
    <section className="card bg-paper p-6">
      <div className="eyebrow">Done for today</div>
      <h2 className="mt-1 text-[26px] font-semibold">{total ? "That's the day's work." : "Nothing on the plan today."}</h2>
      {total > 0 && (
        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div><dt className="text-[13px] text-muted">Worked</dt><dd className="font-display text-[26px] font-semibold">{total}</dd></div>
          <div><dt className="text-[13px] text-muted">Right first time</dt><dd className="font-display text-[26px] font-semibold">{firstTry ? `${Math.round((cleanFirst / firstTry) * 100)}%` : "—"}</dd></div>
          <div><dt className="text-[13px] text-muted">Findings fixed</dt><dd className="font-display text-[26px] font-semibold">{d.fixes}</dd></div>
          <div><dt className="text-[13px] text-muted">Study time</dt><dd className="font-display text-[26px] font-semibold">{todayMin} min</dd></div>
        </dl>
      )}
      <p className="mt-5 text-[14px] text-muted">
        Tomorrow: {dueTomorrow} review{dueTomorrow === 1 ? "" : "s"} coming back{openedToday ? ` and ${openedToday} finding${openedToday === 1 ? "" : "s"} from today to fix` : ""}.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {moreNew && <button className="btn" onClick={() => addFresh(5)}>Keep going: 5 more new</button>}
        <Link href="/" className="btn btn-ghost">Back to overview</Link>
      </div>
    </section>
  );
}
