"use client";

import { useState } from "react";
import { entOf, entriesFor, fmt, trialBalance, worksheet } from "@/lib/books";
import { ENTITIES, WORKSHEET, type EntityId } from "@/lib/entities";
import { useStore } from "@/lib/store";

type View = "CONS" | EntityId;

const GROUP: EntityId[] = ["HSC", "BWT", "HIE", "RDG", "NGL", "FDN", "CITY"];

export default function LedgerPage() {
  const { s } = useStore();
  const [view, setView] = useState<View>("CONS");
  const count = (e: EntityId) => s.je.filter((j) => entOf(j) === e).length;
  const journal = entriesFor(s.je, view);
  const outside = count("EXT");

  return (
    <div className="flex flex-col gap-4">
      <section className="card p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-[20px] font-semibold">The Halden group</h1>
          <span className="text-[13px] text-muted">Every entity is open. Each dealing posts to the books it belongs to.</span>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {GROUP.map((id) => {
            const e = ENTITIES[id];
            const n = count(id);
            const active = view === id;
            return (
              <button key={id} onClick={() => setView(active ? "CONS" : id)} aria-pressed={active}
                className={`flex flex-col gap-1 rounded-xl border p-3 text-left transition-colors ${active ? "border-ink bg-ink text-white" : "border-line bg-paper hover:border-ink/40"}`}>
                <span className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{e.name}</span>
                  {e.consolidated && <span className={`chip ${active ? "border-white/40 text-white" : "border-mint text-mint-ink"}`}>Consolidated</span>}
                </span>
                <span className={`text-[12px] ${active ? "text-white/80" : "text-muted"}`}>{e.role} · {e.framework}</span>
                <span className={`text-[12px] ${active ? "text-white/80" : "text-muted"}`}>{e.note}</span>
                <span className="mt-1 text-[13px]">{n ? `${n} entr${n === 1 ? "y" : "ies"} posted` : "No entries yet"}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Books">
        {(["CONS", ...WORKSHEET.filter((c) => c !== "RDG"), ...(outside ? ["EXT" as const] : [])] as View[]).map((v) => (
          <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
            className={`rounded-full px-4 py-1.5 text-[14px] font-medium ${view === v ? "bg-ink text-white" : "bg-card text-muted hover:text-ink"}`}>
            {v === "CONS" ? "Consolidated" : v === "EXT" ? "Advisory workpapers" : ENTITIES[v].short}
          </button>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_460px]">
        <section className="card p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[20px] font-semibold">{view === "CONS" ? "Group journal" : `${ENTITIES[view].name}: journal`}</h2>
            <span className="text-[13px] text-muted">{journal.length} entries</span>
          </div>
          {journal.length === 0 ? (
            <p className="mt-3 text-[14px] text-muted">
              {view === "NGL" ? "Northgate keeps its own books. Halden records its share through the equity method, on Halden's books."
                : view === "FDN" || view === "CITY" ? "Nothing yet. This entity's dealings arrive with Chapter 6."
                : "Nothing posted yet. Journal entries you book cleanly in the inbox post here."}
            </p>
          ) : (
            <div className="mt-3 flex flex-col gap-3">
              {[...journal].reverse().map((j) => (
                <div key={j.id} className="rounded-xl border border-line bg-paper p-3">
                  <div className="flex justify-between gap-3 text-[12px] text-muted">
                    <span>{j.id} · {view === "CONS" ? `${ENTITIES[entOf(j)].short} · ` : ""}{j.memo}</span>
                    <span>{new Date(j.at).toLocaleDateString()}</span>
                  </div>
                  <table className="mt-2 w-full text-[14px]">
                    <tbody>
                      {j.lines.map((l, i) => (
                        <tr key={i}><td className={l.cr ? "pl-6" : ""}>{l.a}</td><td className="num w-28">{l.dr ? fmt(l.dr) : ""}</td><td className="num w-28">{l.cr ? fmt(l.cr) : ""}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </section>

        {view === "CONS" ? <Worksheet /> : <EntityTB view={view} />}
      </div>
    </div>
  );
}

/** Consolidating worksheet: one column per consolidated entity with entries, eliminations, then the group total. */
function Worksheet() {
  const { s } = useStore();
  const cols = WORKSHEET.filter((c) => c === "HSC" || entriesFor(s.je, c).length > 0);
  const w = worksheet(s.je, cols);
  const balanced = Math.abs(w.net) < 0.5;
  const cell = (v: number) => (Math.abs(v) < 0.5 ? "" : fmt(v));
  return (
    <section className="card h-fit overflow-x-auto p-5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[20px] font-semibold">Consolidating worksheet</h2>
        {w.rows.length > 0 && <span className={`chip ${balanced ? "border-mint text-mint-ink" : "border-orange-soft text-orange-ink"}`}>{balanced ? "In balance" : "Out of balance"}</span>}
      </div>
      <p className="mt-1 text-[12px] text-muted">Net balances: debits positive, credits in parentheses.</p>
      {w.rows.length === 0 ? (
        <p className="mt-3 text-[14px] text-muted">Empty until the first entry posts.</p>
      ) : (
        <table className="mt-3 w-full text-[13px]">
          <thead>
            <tr className="border-b border-line text-[12px] text-muted">
              <th className="py-1 text-left font-medium">Account</th>
              {cols.map((c) => <th key={c} className="num px-1 font-medium">{ENTITIES[c].short}</th>)}
              <th className="num pl-1 font-semibold text-ink">Group</th>
            </tr>
          </thead>
          <tbody>
            {w.rows.map((r) => (
              <tr key={r.a} className="border-b border-line/60">
                <td className="py-1.5 pr-2">{r.a}</td>
                {r.by.map((v, i) => <td key={i} className="num px-1">{cell(v)}</td>)}
                <td className="num pl-1 font-medium">{cell(r.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="mt-3 text-[12px] text-muted">Northgate (30%) shows up only as Halden&apos;s investment line. The Foundation and the City aren&apos;t consolidated.</p>
    </section>
  );
}

function EntityTB({ view }: { view: EntityId }) {
  const { s } = useStore();
  const tb = trialBalance(entriesFor(s.je, view));
  const balanced = Math.abs(tb.dr - tb.cr) < 0.5;
  return (
    <section className="card h-fit p-5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[20px] font-semibold">Trial balance</h2>
        {tb.rows.length > 0 && <span className={`chip ${balanced ? "border-mint text-mint-ink" : "border-orange-soft text-orange-ink"}`}>{balanced ? "In balance" : "Out of balance"}</span>}
      </div>
      <p className="mt-1 text-[12px] text-muted">{ENTITIES[view].name} · {ENTITIES[view].framework}</p>
      {tb.rows.length === 0 ? (
        <p className="mt-3 text-[14px] text-muted">No balances yet.</p>
      ) : (
        <table className="mt-3 w-full text-[14px]">
          <thead><tr className="border-b border-line text-[12px] text-muted"><th className="py-1 text-left font-medium">Account</th><th className="num font-medium">Debit</th><th className="num font-medium">Credit</th></tr></thead>
          <tbody>
            {tb.rows.map((r) => (
              <tr key={r.a} className="border-b border-line/60"><td className="py-1.5">{r.a}</td><td className="num">{r.dr ? fmt(r.dr) : ""}</td><td className="num">{r.cr ? fmt(r.cr) : ""}</td></tr>
            ))}
          </tbody>
          <tfoot><tr className="font-semibold"><td className="py-2">Total</td><td className="num">{fmt(tb.dr)}</td><td className="num">{fmt(tb.cr)}</td></tr></tfoot>
        </table>
      )}
    </section>
  );
}
