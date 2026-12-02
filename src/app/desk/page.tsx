"use client";

import { useState } from "react";
import { EventPlayer } from "@/components/EventPlayer";
import { CHAPTERS, QUEUE, TYPES } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export default function DeskPage() {
  const { s } = useStore();
  const next = QUEUE.findIndex((e) => !s.results[e.id]);
  const nextIdx = next < 0 ? QUEUE.length : next;
  // the event being worked stays pinned until the user clicks Next
  const [pinned, setPinned] = useState<string | null>(null);
  const current = (pinned && QUEUE.find((e) => e.id === pinned)) || QUEUE[nextIdx];
  const done = QUEUE.length - QUEUE.filter((e) => !s.results[e.id]).length;
  const from = Math.max(0, nextIdx - 5);
  const to = Math.min(QUEUE.length, nextIdx + 6);

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
      <section aria-label="Queue" className="card order-2 flex flex-col gap-3 p-4 lg:order-none">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[16px] font-semibold">Inbox</h2>
          <span className="text-[13px] text-muted">{done} / {QUEUE.length} done</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-line2"><div className="h-full bg-ink" style={{ width: `${(done / QUEUE.length) * 100}%` }} /></div>
        <ol className="flex flex-col gap-1.5">
          {QUEUE.slice(from, to).map((e, k) => {
            const i = from + k;
            const st = s.results[e.id];
            const upcoming = i > nextIdx;
            const isCur = current && e.id === current.id;
            return (
              <li key={e.id} className={`rounded-xl border px-3 py-2.5 ${isCur ? "border-ink bg-paper" : "border-transparent"} ${upcoming ? "opacity-50" : ""}`}>
                <div className="flex items-center justify-between text-[12px] text-muted">
                  <span>{i + 1} · {CHAPTERS[e.chapter]}</span>
                  <span className="h-2.5 w-2.5 rounded-full" aria-label={st ?? (upcoming ? "upcoming" : "to do")}
                    style={{ background: st === "clean" ? "var(--color-mint)" : st === "finding" ? "var(--color-orange)" : upcoming ? "#D6D6D6" : "#111" }} />
                </div>
                <div className="mt-0.5 text-[14px] font-medium">{upcoming ? "Upcoming" : e.title}</div>
                {!upcoming && <div className="mt-1"><span className="chip">{TYPES[e.type]}</span></div>}
              </li>
            );
          })}
        </ol>
      </section>

      {current ? (
        <EventPlayer key={current.id} ev={current} mode="first"
          onAttempt={() => setPinned(current.id)} onDone={() => setPinned(null)} />
      ) : (
        <div className="card grid place-items-center p-10 text-center">
          <div><h2 className="text-[20px] font-semibold">Inbox zero</h2><p className="mt-1 text-muted">Every event is booked. Reviews will keep coming back on the Findings page.</p></div>
        </div>
      )}
    </div>
  );
}

