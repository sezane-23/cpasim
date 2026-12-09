"use client";

import { useMemo } from "react";
import { fmt } from "@/lib/books";
import { marks, rightPath, tokens, wrongPath, type Mark, type Path } from "@/lib/replay";
import type { HaldenEvent } from "@/lib/types";

export interface Miss { got: number; want: number[] }

export interface Replay {
  wrong: Path | null;
  right: Path | null;
  marks: Mark[];
  /** The number is a step in the worked answer: right so far, but stopped too early. */
  partial: boolean;
}

/** Work out how the student's number was built from the figures in the question, and how the right one is built. */
export function useReplay(ev: HaldenEvent, miss: Miss | null): Replay | null {
  return useMemo(() => {
    if (!miss) return null;
    let right: Path | null = null, wrong: Path | null = null;
    for (const w of miss.want) {
      const r = rightPath(ev.text, ev.why, w);
      const x = wrongPath(ev.text, miss.got, r);
      if (x || (r && !right)) { right = r; wrong = x; }
      if (x) break;
    }
    if (!wrong && !right) return null;
    const inWhy = (v: number) => tokens(ev.why).some((t) => Math.abs(t.value - v) <= Math.max(0.5, Math.abs(v) * 1e-6));
    const partial = inWhy(miss.got);
    // Only strike figures that really misled: none on a correct-but-early stop, and without a right path
    // to compare against, none that the worked answer itself uses.
    const misled = !wrong || partial ? null : right ? wrong : { ...wrong, used: wrong.used.filter((t) => !inWhy(t.value)) };
    return { wrong, right, partial, marks: marks(ev.text, misled, right) };
  }, [ev, miss]);
}

const show = (v: number, p: Path | null) => {
  const neg = v < 0;
  const a = Math.abs(v);
  const s = a >= 100 ? fmt(a) : String(Math.round(a * 100) / 100);
  return (neg ? "−" : "") + (p?.unit === "$" ? "$" : "") + s;
};

/** The question text, with the figures that misled you struck through and (once revealed) the ones that matter marked. */
export function MarkedText({ text, marks, reveal }: { text: string; marks: Mark[]; reveal: boolean }) {
  const parts: React.ReactNode[] = [];
  let at = 0;
  marks.forEach((m, i) => {
    if (m.tone === "good" && !reveal) return;
    if (m.start > at) parts.push(text.slice(at, m.start));
    parts.push(
      m.tone === "bad"
        ? <mark key={i} className="rounded bg-orange/15 px-0.5 text-orange-ink line-through decoration-orange decoration-2" title="This is what pulled you off">{text.slice(m.start, m.end)}</mark>
        : <mark key={i} className="rounded bg-mint/40 px-0.5 text-mint-ink" title="This is what the answer turns on">{text.slice(m.start, m.end)}</mark>,
    );
    at = m.end;
  });
  parts.push(text.slice(at));
  return <>{parts}</>;
}

function Line({ p, v, tone }: { p: Path; v: number; tone: "bad" | "good" }) {
  return (
    <div className={`num flex flex-wrap items-baseline gap-x-1.5 rounded-lg px-3 py-2 text-[15px] ${tone === "bad" ? "bg-orange/10 text-orange-ink" : "bg-mint/25 text-mint-ink"}`}>
      {p.parts.map((x, i) => <span key={i} className={/^[×÷+−()]$/.test(x) ? "opacity-60" : "font-medium"}>{x}</span>)}
      <span className="opacity-60">=</span>
      <span className="font-semibold">{show(v, p)}</span>
    </div>
  );
}

/** Trap replay: your path vs the right path, built from the question's own figures. */
export function ReplayBox({ replay, got, reveal, tapped }: { replay: Replay; got: number; reveal: boolean; tapped?: boolean }) {
  const { wrong, right } = replay;
  if (!wrong && !reveal) return null;
  const flipped = wrong && Math.sign(wrong.result) !== Math.sign(got);
  const bad = replay.marks.filter((m) => m.tone === "bad").length;
  return (
    <section className="flex flex-col gap-2 rounded-xl border border-line bg-card p-4" aria-label="Trap replay">
      <div className="eyebrow">Trap replay</div>
      {tapped !== undefined && (
        <p className={`text-[14px] font-medium ${tapped ? "text-mint-ink" : "text-orange-ink"}`}>
          {tapped ? "You found it. That's the part that pulled you off." : "Not that part. The struck-through words in the question are what pulled you off."}
        </p>
      )}
      {wrong ? (
        <>
          <p className="text-[14px]">Here&apos;s how you got <strong>{show(got, wrong)}</strong>{flipped ? ", with the sign flipped" : ""}:</p>
          <Line p={wrong} v={got} tone={replay.partial ? "good" : "bad"} />
          {replay.partial ? (
            <p className="text-[13px] text-muted">That step is right, but it&apos;s where the work starts, not where it ends. You stopped one step early.</p>
          ) : bad > 0 ? (
            <p className="text-[13px] text-muted">The struck-through figure{bad > 1 ? "s" : ""} in the question {bad > 1 ? "are" : "is"} what pulled you off.</p>
          ) : null}
        </>
      ) : (
        <p className="text-[14px]">You entered <strong>{show(got, right)}</strong>.</p>
      )}
      {reveal && right && (
        <>
          <p className="mt-1 text-[14px]">The right path:</p>
          <Line p={right} v={right.result} tone="good" />
        </>
      )}
    </section>
  );
}

/** Split the question into tappable clauses. */
function clauses(text: string): { start: number; end: number }[] {
  // cut after punctuation followed by a space (so "$190,000" and "2.5" stay whole)
  const out: { start: number; end: number }[] = [];
  let start = 0;
  for (let i = 0; i <= text.length; i++) {
    const cut = i === text.length || (/[,;:.?!]/.test(text[i]) && (i + 1 === text.length || /\s/.test(text[i + 1])));
    if (!cut) continue;
    const end = Math.min(text.length, i + 1);
    let s0 = start;
    while (s0 < end && /\s/.test(text[s0])) s0++;
    if (end > s0) out.push({ start: s0, end });
    start = end;
  }
  return out;
}

/** Tap the trap: after a miss, find the words in the question that pulled you off. */
export function TapTheTrap({ text, marks, onTap }: { text: string; marks: Mark[]; onTap: (hit: boolean) => void }) {
  const bad = marks.filter((m) => m.tone === "bad");
  const parts: React.ReactNode[] = [];
  let at = 0;
  clauses(text).forEach((c, i) => {
    if (c.start > at) parts.push(text.slice(at, c.start));
    const hit = bad.some((m) => m.start < c.end && m.end > c.start);
    parts.push(
      <button key={i} type="button" onClick={() => onTap(hit)}
        className="inline rounded px-0.5 text-left text-ink underline decoration-line2 decoration-dotted underline-offset-4 hover:bg-orange/15 hover:decoration-orange">
        {text.slice(c.start, c.end)}
      </button>,
    );
    at = c.end;
  });
  parts.push(text.slice(at));
  return <>{parts}</>;
}
