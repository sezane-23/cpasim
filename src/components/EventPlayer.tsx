"use client";

import { useState } from "react";
import { ACCOUNTS, CHAPTERS, KINDS, TYPES } from "@/lib/catalog";
import { fmt } from "@/lib/books";
import { gradeFields, gradeJE, gradeTreatment, readDraft, type DraftRow } from "@/lib/grade";
import { useStore, type Mode } from "@/lib/store";
import type { Grade, HaldenEvent, JELine, Treatment } from "@/lib/types";

const blankRows = (n = 3): DraftRow[] => Array.from({ length: n }, () => ({ a: "", dr: "", cr: "" }));

type Feedback =
  | { tone: "ok"; title: string }
  | { tone: "miss"; title: string; body: string; kindLabel: string }
  | { tone: "info"; title: string; body: string }
  | { tone: "shown"; title: string };

export function EventPlayer({ ev, mode, onDone, onAttempt }: { ev: HaldenEvent; mode: Mode; onDone?: () => void; onAttempt?: () => void }) {
  const store = useStore();
  const record: typeof store.record = (...a) => { onAttempt?.(); store.record(...a); };
  const [rows, setRows] = useState<DraftRow[]>(blankRows(Math.max(3, ev.key?.length ?? 0)));
  const [vals, setVals] = useState<Record<string, string>>({});
  const [treat, setTreat] = useState<Treatment | null>(null);
  const [fb, setFb] = useState<Feedback | null>(null);
  const [locked, setLocked] = useState(false);
  const [missed, setMissed] = useState(false);

  const needsJE = ev.type === "entry" || (ev.type === "close" && treat === "adjust" && !!ev.key);

  function submit() {
    let g: Grade;
    let lines: JELine[] | undefined;
    if (ev.type === "close") {
      g = gradeTreatment(ev, treat);
      if ("ok" in g && g.ok && ev.fields) g = gradeFields(ev, vals);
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
      g = gradeFields(ev, vals);
    }

    if ("incomplete" in g) return setFb({ tone: "info", title: "Not finished", body: g.incomplete });
    if (g.ok) {
      // a first attempt only counts as clean if nothing was missed before it
      if (!missed) record(ev, mode, true, undefined, lines);
      else if (mode === "fix") record(ev, mode, true);
      setLocked(true);
      if (missed && mode !== "fix")
        return setFb({ tone: "info", title: "Right this time", body: "The finding stays open. Clear it from Findings once it's had a day to settle." });
      return setFb({ tone: "ok", title: mode === "fix" ? "Finding cleared" : "Clean" });
    }
    if (!missed) { record(ev, mode, false, g.kind); setMissed(true); }
    setFb({ tone: "miss", title: "Not quite", body: g.msg, kindLabel: KINDS[g.kind].label });
  }

  function showMe() {
    if (!missed) { record(ev, mode, false, "shown"); setMissed(true); }
    setLocked(true);
    setFb({ tone: "shown", title: "Here's the answer" });
  }

  const reveal = locked;

  return (
    <article className="card flex flex-col gap-5 bg-paper p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">{ev.id}</span>
        <span className="chip">{CHAPTERS[ev.chapter]}</span>
        <span className="chip">{TYPES[ev.type]}</span>
        {mode !== "first" && <span className="chip border-orange-soft text-orange-ink">{mode === "fix" ? "Fixing a finding" : "Review"}</span>}
      </div>
      <div>
        <h1 className="text-[24px] font-semibold leading-tight">{ev.title}</h1>
        <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-muted">{ev.text}</p>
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

      {needsJE && <JEEditor rows={rows} setRows={setRows} disabled={locked} />}

      {!needsJE && ev.fields && (ev.type !== "close" || treat) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {ev.fields.map((f) => (
            <label key={f.k} className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium">{f.label}</span>
              <input className={`input ${f.text || f.date ? "" : "num"}`} disabled={locked} value={vals[f.k] ?? ""}
                placeholder={f.date ? "e.g. Oct 25" : f.text ? "Type your answer" : "0"}
                inputMode={f.text || f.date ? "text" : "decimal"}
                onChange={(e) => setVals((v) => ({ ...v, [f.k]: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && !locked && submit()} />
            </label>
          ))}
        </div>
      )}

      {fb && <FeedbackBox fb={fb} />}
      {reveal && <Answer ev={ev} />}

      <div className="flex flex-wrap gap-2">
        {!locked && <button className="btn" onClick={submit}>{needsJE ? "Post entry" : "Submit"}</button>}
        {!locked && <button className="btn btn-ghost" onClick={showMe}>Show me</button>}
        {locked && onDone && <button className="btn" onClick={onDone}>Next</button>}
      </div>
    </article>
  );
}

function JEEditor({ rows, setRows, disabled }: { rows: DraftRow[]; setRows: (r: DraftRow[]) => void; disabled: boolean }) {
  const upd = (i: number, k: keyof DraftRow, v: string) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return (
    <div>
      <div className="eyebrow mb-2">Journal entry</div>
      <datalist id="accts">{Object.keys(ACCOUNTS).map((a) => <option key={a} value={a} />)}</datalist>
      <div className="grid grid-cols-[1fr_120px_120px] gap-2 text-[12px] font-medium text-muted">
        <span>Account</span><span className="text-right">Debit</span><span className="text-right">Credit</span>
      </div>
      <div className="mt-1 flex flex-col gap-2">
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_120px_120px] gap-2">
            <input className={`input ${r.cr && !r.dr ? "pl-8" : ""}`} list="accts" placeholder="Account" aria-label={`Line ${i + 1} account`} disabled={disabled} value={r.a} onChange={(e) => upd(i, "a", e.target.value)} />
            <input className="input num" inputMode="decimal" aria-label={`Line ${i + 1} debit`} disabled={disabled} value={r.dr} onChange={(e) => upd(i, "dr", e.target.value)} />
            <input className="input num" inputMode="decimal" aria-label={`Line ${i + 1} credit`} disabled={disabled} value={r.cr} onChange={(e) => upd(i, "cr", e.target.value)} />
          </div>
        ))}
      </div>
      {!disabled && <button className="mt-2 text-[13px] font-medium text-muted hover:text-ink" onClick={() => setRows([...rows, { a: "", dr: "", cr: "" }])}>+ Add line</button>}
    </div>
  );
}

function FeedbackBox({ fb }: { fb: Feedback }) {
  const style = fb.tone === "ok" ? "border-mint bg-mint/25" : fb.tone === "miss" ? "border-orange-soft bg-orange/10" : "border-line2 bg-card";
  return (
    <div role="status" className={`rounded-xl border p-4 ${style}`}>
      <div className="flex items-center gap-2 font-semibold">
        {fb.title}
        {fb.tone === "miss" && <span className="chip border-orange-soft text-orange-ink">{fb.kindLabel}</span>}
      </div>
      {"body" in fb && <p className="mt-1 text-[14px] text-muted">{fb.body}</p>}
      {fb.tone === "miss" && <p className="mt-2 text-[13px] text-muted">This is logged as an audit finding. Try again, or use Show me.</p>}
    </div>
  );
}

function Answer({ ev }: { ev: HaldenEvent }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-card p-4">
      {ev.key && (
        <table className="w-full max-w-xl text-[14px]">
          <thead><tr className="text-[12px] text-muted"><th className="text-left font-medium">Account</th><th className="num font-medium">Debit</th><th className="num font-medium">Credit</th></tr></thead>
          <tbody>
            {ev.key.map((l, i) => (
              <tr key={i}><td className={l.cr ? "pl-6" : ""}>{l.a}</td><td className="num">{l.dr ? fmt(l.dr) : ""}</td><td className="num">{l.cr ? fmt(l.cr) : ""}</td></tr>
            ))}
          </tbody>
        </table>
      )}
      {ev.treatment && <div className="text-[14px]"><span className="text-muted">Treatment: </span>{ev.treatment === "adjust" ? "Adjust" : ev.treatment === "disclose" ? "Disclose only" : "No action"}</div>}
      {ev.fields && !ev.key && (
        <ul className="text-[14px]">
          {ev.fields.map((f) => (
            <li key={f.k}><span className="text-muted">{f.label}: </span><strong>{f.text ? f.text[0] : f.date ? f.date : fmt(f.key ?? 0)}</strong></li>
          ))}
        </ul>
      )}
      <p className="text-[14px]"><span className="font-medium">Why: </span>{ev.why}</p>
      <p className="rounded-lg bg-paper px-3 py-2 text-[14px]"><span className="font-medium">Add to your notes: </span>{ev.note}</p>
    </div>
  );
}
