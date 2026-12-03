"use client";

import { useMemo, useState } from "react";
import { fmt } from "@/lib/books";
import { KINDS } from "@/lib/catalog";
import { brief, judge, model } from "@/lib/junior";
import { rightPath, wrongPath } from "@/lib/replay";
import type { HaldenEvent, TrapKind } from "@/lib/types";

/** What the student did on their first miss: Priya made the same mistake. */
export interface FirstMiss {
  kind: TrapKind;
  msg: string | null;
  got?: number;
  want?: number[];
  pick?: string;
  je?: boolean;
}

interface Msg { who: "priya" | "you"; text: string }

const money = (v: number, dollars: boolean) => (v < 0 ? "−" : "") + (dollars ? "$" : "") + (Math.abs(v) >= 100 ? fmt(Math.abs(v)) : String(Math.round(Math.abs(v) * 100) / 100));

function opener(ev: HaldenEvent, m: FirstMiss): string {
  if (m.kind === "shown") return "I'm stuck on this one too. How would you explain it to me in one sentence?";
  if (m.got != null) {
    let how: string | null = null, dollars = /\$/.test(ev.text);
    for (const w of m.want ?? []) {
      const p = wrongPath(ev.text, m.got, rightPath(ev.text, ev.why, w));
      if (p) { how = p.parts.join(" "); dollars = p.unit === "$"; break; }
    }
    return how
      ? `I did ${how} and booked ${money(m.got, dollars)}. The controller kicked it back. What did I miss?`
      : `I came up with ${money(m.got, dollars)} and the controller kicked it back. What did I miss?`;
  }
  if (m.pick && ev.type === "close") return `I marked this one “${m.pick}”. The controller disagreed. What's the right call, and why?`;
  if (m.pick) return `I went with “${m.pick}”. The controller says that's wrong. Why?`;
  if (m.je) return `I posted this entry and the controller kicked it back: ${KINDS[m.kind].label.toLowerCase()}. What did I get wrong?`;
  return "I got this one wrong the same way. What did I miss?";
}

/** Fix the junior: explain the mistake back to Priya in one sentence. Replaces passive "notes". */
export function FixJunior({ ev, miss }: { ev: HaldenEvent; miss: FirstMiss }) {
  const b = useMemo(() => brief(miss.msg, miss.kind, ev.note, ev.why), [ev, miss]);
  const [thread, setThread] = useState<Msg[]>(() => [{ who: "priya", text: opener(ev, miss) }]);
  const [draft, setDraft] = useState("");
  const [tries, setTries] = useState(0);
  const [state, setState] = useState<"open" | "fixed" | "shown">("open");
  const best = model(miss.msg, ev.note, ev.why);

  function send() {
    const r = draft.trim();
    if (!r || state !== "open") return;
    const v = judge(r, b);
    const n = tries + 1;
    setTries(n);
    setDraft("");
    if (v.ok) {
      setThread((t) => [...t, { who: "you", text: r }, { who: "priya", text: "That makes sense. I'll fix it and resubmit." }]);
      setState("fixed");
    } else if (n >= 3) {
      setThread((t) => [...t, { who: "you", text: r }, { who: "priya", text: "I'm still not sure. I'll ask the controller." }]);
      setState("shown");
    } else {
      setThread((t) => [...t, { who: "you", text: r }, { who: "priya", text: v.ask }]);
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-line bg-paper p-4" aria-label="Fix the junior">
      <div className="flex items-center justify-between gap-2">
        <div className="eyebrow">Fix the junior</div>
        {state === "fixed" && <span className="chip border-mint bg-mint/30 text-mint-ink">Explained</span>}
      </div>
      <ol className="flex flex-col gap-2">
        {thread.map((m, i) => (
          <li key={i} className={`flex flex-col gap-0.5 ${m.who === "you" ? "items-end" : "items-start"}`}>
            {m.who === "priya" && (i === 0 || thread[i - 1].who !== "priya") && <span className="text-[12px] text-muted">Priya Rao, staff accountant</span>}
            <p className={`max-w-[60ch] rounded-2xl px-3 py-2 text-[14px] ${m.who === "you" ? "bg-ink text-white" : "bg-card"}`}>{m.text}</p>
          </li>
        ))}
      </ol>
      {state === "open" && (
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <input className="input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={miss.kind === "shown" ? "One sentence: how you'd explain it" : "One sentence: what she missed and what to do instead"} aria-label="Your reply to Priya" />
          <button className="btn shrink-0" disabled={!draft.trim()}>Reply</button>
        </form>
      )}
      {state === "open" && tries >= 1 && (
        <button className="self-start text-[13px] text-muted underline underline-offset-2" onClick={() => setState("shown")}>I&apos;m not sure. Show the controller&apos;s version</button>
      )}
      {state !== "open" && (
        <p className="rounded-lg bg-card px-3 py-2 text-[14px]"><span className="font-medium">{state === "fixed" ? "Compare with the controller's version: " : "The controller's version: "}</span>{best}</p>
      )}
    </section>
  );
}
