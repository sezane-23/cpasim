"use client";

import { fmt, trialBalance } from "@/lib/books";
import { useStore } from "@/lib/store";

export default function LedgerPage() {
  const { s } = useStore();
  const tb = trialBalance(s.je);
  const balanced = Math.abs(tb.dr - tb.cr) < 0.5;

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_420px]">
      <section className="card p-5">
        <div className="flex items-baseline justify-between">
          <h1 className="text-[20px] font-semibold">General journal</h1>
          <span className="text-[13px] text-muted">{s.je.length} entries posted</span>
        </div>
        {s.je.length === 0 ? (
          <p className="mt-3 text-[14px] text-muted">Nothing posted yet. Journal-entry events you book cleanly on the Desk post here.</p>
        ) : (
          <div className="mt-3 flex flex-col gap-3">
            {[...s.je].reverse().map((j) => (
              <div key={j.id} className="rounded-xl border border-line bg-paper p-3">
                <div className="flex justify-between text-[12px] text-muted"><span>{j.id} · {j.memo}</span><span>{new Date(j.at).toLocaleDateString()}</span></div>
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

      <section className="card h-fit p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[20px] font-semibold">Trial balance</h2>
          {s.je.length > 0 && <span className={`chip ${balanced ? "border-mint text-mint-ink" : "border-orange-soft text-orange-ink"}`}>{balanced ? "In balance" : "Out of balance"}</span>}
        </div>
        <table className="mt-3 w-full text-[14px]">
          <thead><tr className="border-b border-line text-[12px] text-muted"><th className="py-1 text-left font-medium">Account</th><th className="num font-medium">Debit</th><th className="num font-medium">Credit</th></tr></thead>
          <tbody>
            {tb.rows.map((r) => (
              <tr key={r.a} className="border-b border-line/60"><td className="py-1.5">{r.a}</td><td className="num">{r.dr ? fmt(r.dr) : ""}</td><td className="num">{r.cr ? fmt(r.cr) : ""}</td></tr>
            ))}
          </tbody>
          <tfoot><tr className="font-semibold"><td className="py-2">Total</td><td className="num">{fmt(tb.dr)}</td><td className="num">{fmt(tb.cr)}</td></tr></tfoot>
        </table>
        <p className="mt-3 text-[12px] text-muted">Statements (balance sheet, income statement) build from this once the Year 1 story events are ported.</p>
      </section>
    </div>
  );
}
