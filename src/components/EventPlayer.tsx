"use client";

import { useMemo, useState } from "react";
import { ACCOUNTS, CHAPTERS, KINDS, TYPES } from "@/lib/catalog";
import { balances, entOf, entriesFor, fmt } from "@/lib/books";
import { gradeFields, gradeJE, gradeTreatment, readDraft, type DraftRow } from "@/lib/grade";
import { useStore, type Mode } from "@/lib/store";
import { ENTITIES, senderOf } from "@/lib/entities";
import { rightPath, wrongPath } from "@/lib/replay";
import { MarkedText, ReplayBox, TapTheTrap, useReplay, type Miss } from "./TrapReplay";
import type { Choice, Field, Grade, HaldenEvent, JELine, PostedJE, Treatment } from "@/lib/types";

const blankRows = (n = 3): DraftRow[] => Array.from({ length: n }, () => ({ a: "", dr: "", cr: "" }));

type Feedback =
  | { tone: "ok"; title: string; body?: string }
  | { tone: "miss"; title: string; body: string; kindLabel: string; blind?: boolean }
  | { tone: "info"; title: string; body: string }
  | { tone: "shown"; title: string };

interface Props {
  ev: HaldenEvent;
  mode: Mode;
  /** Called right before the first result is recorded, so the parent can pin this presentation. */
  onAttempt?: () => void;
  onDone?: () => void;
  doneLabel?: string;
  /** Practice: grade and explain, but record nothing. */
  practice?: boolean;
  /** Learn-all inbox: show it as a business dealing; the topic name appears only once it's answered. */
  inbox?: boolean;
}

export function EventPlayer({ ev, mode, onAttempt, onDone, doneLabel = "Next", practice = false, inbox = false }: Props) {
  const store = useStore();
  const record: typeof store.record = (...a) => { onAttempt?.(); if (!practice) store.record(...a); };
  const [rows, setRows] = useState<DraftRow[]>(blankRows(Math.max(3, ev.key?.length ?? 0)));
  const [vals, setVals] = useState<Record<string, string>>({});
  const [treat, setTreat] = useState<Treatment | null>(null);
  const [fb, setFb] = useState<Feedback | null>(null);
  const [locked, setLocked] = useState(false);
  const [missed, setMissed] = useState(false);
  const [postedLines, setPostedLines] = useState<JELine[] | null>(null);
  const [miss, setMiss] = useState<Miss | null>(null);
  const ent = ev.entity ? ENTITIES[ev.entity] : null;
  // confidence call made before answering; and the tap-the-trap step after a miss
  const [sure, setSure] = useState<boolean | null>(null);
  const [tap, setTap] = useState<boolean | null>(null);
  const replay = useReplay(ev, miss);
  // after a miss, if we know which words misled, the student finds them before seeing the explanation
  const tapPending = locked && !!replay && !replay.partial && replay.marks.some((m) => m.tone === "bad") && tap === null;

  // written-answer fields switched to options (after an unmatched answer, or on request)
  const [picked, setPicked] = useState<Record<string, true>>({});
  const view = useMemo<HaldenEvent>(
    () => ({ ...ev, fields: ev.fields?.map((f) => (picked[f.k] && f.fallback ? { ...f, text: undefined, choices: f.fallback } : f)) }),
    [ev, picked],
  );
  const toOptions = (k: string) => { setPicked((p) => ({ ...p, [k]: true })); setVals((v) => ({ ...v, [k]: "" })); };

  const needsJE = ev.type === "entry" || (ev.type === "close" && treat === "adjust" && !!ev.key);

  function submit() {
    if (sure === null) return setFb({ tone: "info", title: "Call it first", body: "Before you answer: are you sure, or guessing?" });
    let g: Grade;
    let lines: JELine[] | undefined;
    if (ev.type === "close") {
      g = gradeTreatment(ev, treat);
      if ("ok" in g && g.ok && view.fields) g = gradeFields(view, vals);
    } else if (needsJE) {
      const r = readDraft(rows);
      if (r.bad.length) return setFb({ tone: "info", title: "Not ready to post", body: r.bad.join(" ") });
      if (!r.lines.length) return setFb({ tone: "info", title: "Nothing to post", body: "Build the entry first." });
      const dr = r.lines.reduce((t, l) => t + (l.dr ?? 0), 0), cr = r.lines.reduce((t, l) => t + (l.cr ?? 0), 0);
      if (Math.abs(dr - cr) >= 0.5)
        return setFb({ tone: "info", title: "Debits don't equal credits", body: `Debits ${fmt(dr)} vs credits ${fmt(cr)}. Balance it before posting.` });
      lines = r.lines;
      g = gradeJE(ev, lines);
    } else {
      g = gradeFields(view, vals);
    }

    if ("incomplete" in g) {
      if (g.unmatched) { toOptions(g.unmatched); return setFb({ tone: "info", title: "Didn't recognize that", body: g.incomplete }); }
      return setFb({ tone: "info", title: "Not finished", body: g.incomplete });
    }
    if (g.ok) {
      setLocked(true);
      record(ev, mode, true, undefined, lines, sure);
      if (lines && mode === "first" && !practice) setPostedLines(lines);
      if (!sure) return setFb({
        tone: "info", title: "Right, but a guess",
        body: mode === "fix" ? "Finding closed. It comes back in 2 days to check it wasn't luck." : "Counted as shaky, not clean: it comes back in 3 days instead of moving out to the next interval.",
      });
      return setFb({
        tone: "ok",
        title: mode === "fix" ? "Fixed" : "Clean",
        body: mode === "fix" ? "Finding closed. It comes back in 2 days to make sure it stuck." : mode === "review" ? "Still solid. The next return is further out." : undefined,
      });
    }
    record(ev, mode, false, g.kind, undefined, sure);
    setMissed(true);
    setMiss(g.got != null && g.want?.length ? { got: g.got, want: g.want } : null);
    setLocked(true); // one attempt, like the exam: once it's wrong, it's wrong
    setFb({ tone: "miss", title: sure ? "Wrong, and you were sure: blind spot" : "Wrong", body: g.msg, kindLabel: KINDS[g.kind].label, blind: !!sure });
  }

  function showMe() {
    if (!missed) { record(ev, mode, false, "shown"); setMissed(true); }
    setLocked(true);
    setFb({ tone: "shown", title: "Here's the answer" });
  }

  return (
    <article className="card flex flex-col gap-5 bg-paper p-6">
      <div className="flex flex-wrap items-center gap-2">
        {inbox && ent && <span className="chip border-ink/30 text-ink" title={ent.note}>{ent.name}{ent.id === "EXT" ? "" : ` · ${ent.framework}`}</span>}
        {inbox && <span className="chip">From: {senderOf(ev)}</span>}
        {!inbox && <span className="chip">{ev.id}</span>}
        {(!inbox || locked) && <span className="chip">{CHAPTERS[ev.chapter]}</span>}
        <span className="chip">{TYPES[ev.type]}</span>
        {ev.variable && <span className="chip" title="This changes each time it comes back">{ev.type === "choice" ? "Changes each visit" : "New numbers each visit"}</span>}
        {mode !== "first" && <span className="chip border-orange-soft text-orange-ink">{mode === "fix" ? "Fixing a finding" : "Review"}</span>}
      </div>
      <div>
        {inbox && !locked
          ? <h1 className="text-[20px] font-semibold leading-tight">{mode === "fix" ? "The auditors sent this one back" : mode === "review" ? "Follow-up" : "New dealing"}</h1>
          : <h1 className="text-[24px] font-semibold leading-tight">{ev.title}</h1>}
        <p className="mt-3 max-w-[70ch] whitespace-pre-line text-[15px] leading-relaxed text-muted">{tapPending ? <TapTheTrap text={ev.text} marks={replay!.marks} onTap={setTap} /> : replay ? <MarkedText text={ev.text} marks={replay.marks} reveal={locked} /> : ev.text}</p>
      </div>

      {ev.type === "close" && (
        <fieldset className="flex flex-wrap gap-2" disabled={locked}>
          <legend className="eyebrow mb-2">Treatment</legend>
          {(["adjust", "disclose", "none"] as Treatment[]).map((t) => (
            <label key={t} className={`chip cursor-pointer px-3 py-1.5 text-[13px] ${treat === t ? "border-ink bg-ink text-white" : ""}`}>
              <input type="radio" name="treat" className="sr-only" checked={treat === t} onChange={() => setTreat(t)} />
              {t === "adjust" ? "Adjust the statements" : t === "disclose" ? "Disclose only" : "No action"}
            </label>
          ))}
        </fieldset>
      )}

      {needsJE && <JEEditor rows={rows} setRows={setRows} disabled={locked} options={ev.options ?? Object.keys(ACCOUNTS)} />}

      {!needsJE && view.fields && (ev.type !== "close" || treat) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {view.fields.map((f) =>
            f.choices ? (
              <fieldset key={f.k} className={`grid gap-2 sm:col-span-2 ${f.choices.every((c) => c.label.length <= 28) ? "sm:grid-cols-2" : ""}`} disabled={locked}>
                <legend className="mb-1 text-[13px] font-medium">{f.label}</legend>
                {f.choices.map((c) => {
                  const on = vals[f.k] === c.label;
                  const showOk = locked && c.ok;
                  return (
                    <label key={c.label} className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 text-[14px] ${showOk ? "border-mint bg-mint/20" : on ? "border-ink bg-card" : "border-line2 hover:bg-card"}`}>
                      <input type="radio" name={f.k} className="mt-1 accent-ink" checked={on} onChange={() => setVals((v) => ({ ...v, [f.k]: c.label }))} />
                      <span>{c.label}</span>
                    </label>
                  );
                })}
              </fieldset>
            ) : (
              <label key={f.k} className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium">{f.label}</span>
                <input className={`input ${f.text || f.date ? "" : "num"}`} disabled={locked} value={vals[f.k] ?? ""}
                  placeholder={f.date ? "e.g. Oct 25" : f.text ? "Type your answer" : "0"}
                  inputMode={f.text || f.date ? "text" : "decimal"}
                  onChange={(e) => setVals((v) => ({ ...v, [f.k]: e.target.value }))}
                  onKeyDown={(e) => e.key === "Enter" && !locked && submit()} />
                {f.text && f.fallback && !locked && (
                  <button type="button" className="self-start text-[12px] text-muted underline underline-offset-2 hover:text-ink" onClick={() => toOptions(f.k)}>Not sure how to word it? Pick from options</button>
                )}
              </label>
            ),
          )}
        </div>
      )}

      {fb && <FeedbackBox fb={fb} practice={practice} />}
      {tapPending && (
        <div role="status" className="rounded-xl border border-ink/20 bg-card p-4">
          <div className="font-semibold">Tap the trap</div>
          <p className="mt-1 text-[14px] text-muted">Which part of the question pulled you off? Tap it above. The explanation opens after.</p>
        </div>
      )}
      {!tapPending && replay && miss && <ReplayBox replay={replay} got={miss.got} reveal={locked} tapped={tap ?? undefined} />}
      {postedLines && <PostedPanel eid={ev.id} lines={postedLines} />}
      {locked && !tapPending && <Answer ev={view} vals={vals} />}

      <div className="flex flex-wrap gap-2">
        {!locked && (
          <div className="flex items-center gap-1 rounded-full border border-line2 p-1" role="radiogroup" aria-label="How sure are you?">
            {([[true, "Sure"], [false, "Guessing"]] as const).map(([v, l]) => (
              <button key={l} role="radio" aria-checked={sure === v} onClick={() => setSure(v)}
                className={`rounded-full px-3 py-1.5 text-[14px] font-medium ${sure === v ? "bg-ink text-white" : "text-muted hover:text-ink"}`}>{l}</button>
            ))}
          </div>
        )}
        {!locked && <button className="btn" onClick={submit}>{needsJE ? "Post entry" : "Submit"}</button>}
        {!locked && <button className="btn btn-ghost" onClick={showMe}>Show me</button>}
        {locked && !tapPending && onDone && <button className="btn" onClick={onDone} autoFocus>{doneLabel}</button>}
      </div>
    </article>
  );
}

function JEEditor({ rows, setRows, disabled, options }: { rows: DraftRow[]; setRows: (r: DraftRow[]) => void; disabled: boolean; options: string[] }) {
  const upd = (i: number, k: keyof DraftRow, v: string) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return (
    <div>
      <div className="eyebrow mb-2">Journal entry</div>
      <div className="grid grid-cols-[1fr_110px_110px] gap-2 text-[12px] font-medium text-muted sm:grid-cols-[1fr_120px_120px]">
        <span>Account</span><span className="text-right">Debit</span><span className="text-right">Credit</span>
      </div>
      <div className="mt-1 flex flex-col gap-2">
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_110px_110px] gap-2 sm:grid-cols-[1fr_120px_120px]">
            <select className={`input ${r.cr && !r.dr ? "pl-8" : ""} ${r.a ? "" : "text-faint"}`} aria-label={`Line ${i + 1} account`} disabled={disabled} value={r.a} onChange={(e) => upd(i, "a", e.target.value)}>
              <option value="">Select account</option>
              {options.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            <input className="input num" inputMode="decimal" aria-label={`Line ${i + 1} debit`} disabled={disabled} value={r.dr} onChange={(e) => upd(i, "dr", e.target.value)} />
            <input className="input num" inputMode="decimal" aria-label={`Line ${i + 1} credit`} disabled={disabled} value={r.cr} onChange={(e) => upd(i, "cr", e.target.value)} />
          </div>
        ))}
      </div>
      {!disabled && <button className="mt-2 text-[13px] font-medium text-muted hover:text-ink" onClick={() => setRows([...rows, { a: "", dr: "", cr: "" }])}>+ Add line</button>}
    </div>
  );
}

/** Shows the entry landing in the ledger: the JE number and each touched account's new balance. */
function PostedPanel({ eid, lines }: { eid: string; lines: JELine[] }) {
  const { s } = useStore();
  const posted: PostedJE | undefined = [...s.je].reverse().find((j) => j.eid === eid);
  const ent = posted ? entOf(posted) : "HSC";
  const bal = balances(entriesFor(s.je, ent));
  const accts = [...new Set(lines.map((l) => l.a))];
  return (
    <div className="posted rounded-xl border border-line bg-card p-4">
      <div className="flex items-center justify-between text-[13px]">
        <span className="font-semibold">Posted to {ENTITIES[ent].name}{posted ? ` · ${posted.id}` : ""}</span>
        <a href="/ledger" className="text-muted underline-offset-2 hover:text-ink hover:underline">Open ledger</a>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {accts.map((a, i) => {
          const delta = lines.filter((l) => l.a === a).reduce((t, l) => t + (l.dr ?? 0) - (l.cr ?? 0), 0);
          const b = bal[a] ?? 0;
          return (
            <div key={a} className="posted-row flex items-center justify-between rounded-lg bg-paper px-3 py-2 text-[13px]" style={{ animationDelay: `${120 + i * 90}ms` }}>
              <span className="truncate">{a}</span>
              <span className="flex items-baseline gap-2">
                <span className={delta > 0 ? "text-mint-ink" : "text-orange-ink"}>{delta > 0 ? "Dr" : "Cr"} {fmt(Math.abs(delta))}</span>
                <span className="num text-muted">bal {fmt(Math.abs(b))} {b >= 0 ? "Dr" : "Cr"}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FeedbackBox({ fb, practice }: { fb: Feedback; practice: boolean }) {
  const style = fb.tone === "ok" ? "border-mint bg-mint/25" : fb.tone === "miss" ? "border-orange-soft bg-orange/10" : "border-line2 bg-card";
  return (
    <div role="status" className={`rounded-xl border p-4 ${style}`}>
      <div className="flex items-center gap-2 font-semibold">
        {fb.title}
        {fb.tone === "miss" && <span className="chip border-orange-soft text-orange-ink">{fb.kindLabel}</span>}
      </div>
      {"body" in fb && fb.body && <p className="mt-1 text-[14px] text-muted">{fb.body}</p>}
      {fb.tone === "miss" && <p className="mt-2 text-[13px] text-muted">{practice ? "Practice only: nothing is recorded." : fb.blind ? "You were sure, so this is the most useful kind of miss. It's flagged as a blind spot and comes first among tomorrow's fixes." : "Logged as an audit finding. It comes back on a later day, with new numbers where the question has them."}</p>}
    </div>
  );
}

/** Split a worked answer into steps: one per sentence or clause. */
function steps(why: string): string[] {
  return why.split(/(?<=[.;])\s+(?=[A-Z$(0-9])/).map((x) => x.trim()).filter(Boolean);
}

/** Why a wrong number is wrong: the authored reason, or how that number is built from the facts. */
function whyWrong(ev: HaldenEvent, c: Choice, f: Field): string {
  if (c.msg && !/is off\.$/.test(c.msg) && c.msg !== "Not that one." && c.msg !== "Not that date.") return c.msg;
  if (c.v != null && f.key != null) {
    const p = wrongPath(ev.text, c.v, rightPath(ev.text, ev.why, f.key));
    if (p) return p.used.length === 1 ? `That's the ${p.parts[0]} from the question, used as is.` : `That comes from ${p.parts.join(" ")}, which isn't the right calculation.`;
  }
  return "Doesn't follow from the facts given.";
}

function Answer({ ev, vals }: { ev: HaldenEvent; vals: Record<string, string> }) {
  const st = steps(ev.why);
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-line bg-card p-4">
      {ev.key && (
        <div>
          <div className="eyebrow mb-2">The correct entry</div>
          <table className="w-full max-w-xl text-[14px]">
            <thead><tr className="text-[12px] text-muted"><th className="text-left font-medium">Account</th><th className="num font-medium">Debit</th><th className="num font-medium">Credit</th></tr></thead>
            <tbody>
              {ev.key.map((l, i) => (
                <tr key={i}><td className={l.cr ? "pl-6" : ""}>{l.a}</td><td className="num">{l.dr ? fmt(l.dr) : ""}</td><td className="num">{l.cr ? fmt(l.cr) : ""}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {ev.treatment && <div className="text-[14px]"><span className="text-muted">Treatment: </span>{ev.treatment === "adjust" ? "Adjust" : ev.treatment === "disclose" ? "Disclose only" : "No action"}</div>}

      <div>
        <div className="eyebrow mb-2">Worked solution</div>
        {st.length > 1 ? (
          <ol className="flex list-decimal flex-col gap-1 pl-5 text-[14px]">{st.map((x, i) => <li key={i}>{x}</li>)}</ol>
        ) : (
          <p className="text-[14px]">{ev.why}</p>
        )}
      </div>

      {ev.fields && !ev.key && ev.fields.map((f) => f.choices && (
        <div key={f.k}>
          <div className="eyebrow mb-2">{ev.fields!.length > 1 ? `${f.label}: every option` : "Every option, explained"}</div>
          <ul className="flex flex-col gap-1.5">
            {f.choices.map((c) => {
              const mine = vals[f.k] === c.label;
              return (
                <li key={c.label} className={`grid grid-cols-[18px_1fr] gap-2 rounded-lg px-3 py-2 text-[14px] ${c.ok ? "bg-mint/25" : mine ? "bg-orange/10" : "bg-paper"}`}>
                  <span aria-hidden className={c.ok ? "text-mint-ink" : "text-orange-ink"}>{c.ok ? "✓" : "✗"}</span>
                  <span>
                    <strong>{c.label}</strong>{mine && <span className="ml-2 text-[12px] text-muted">your answer</span>}
                    <span className="block text-muted">{c.ok ? "Correct." : whyWrong(ev, c, f)}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <p className="rounded-lg bg-paper px-3 py-2 text-[14px]"><span className="font-medium">Rule to remember: </span>{ev.note}</p>
    </div>
  );
}
