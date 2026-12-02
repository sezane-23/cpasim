import { $, T, at, idx, je, num, pick, r0, rg } from "./_kit";

const fx = (x: number) => `$${x.toFixed(3)}`;

export default [
  T("FX-01", "FX", "c", "Foreign currency payable: gain or loss", [254, 787, 1766, 1039, 1174, 539, 2108, 2281, 285, 423, 226, 1758], {
    amt: rg(5, 500, 5), b: rg(0.9, 1.4, 0.01), d1: rg(-0.08, 0.08, 0.01), d2: rg(-0.08, 0.08, 0.01), recv: idx(2), ask: idx(2),
  }, (v0) => {
    const v: Record<string, number> = { ...v0, r0_: v0.b, r1: +(v0.b + v0.d1).toFixed(2), r2: +(v0.b + v0.d1 + v0.d2).toFixed(2) };
    const A = v.amt * 1000;
    const yrEnd = r0(A * (v.r1 - v.r0_));
    const settle = r0(A * (v.r2 - v.r1));
    const sign = v.recv ? 1 : -1;
    const ans = sign * (v.ask ? settle : yrEnd);
    return {
      text: `On Nov 1 Halden ${v.recv ? "sells goods to" : "buys goods from"} a European ${v.recv ? "customer" : "supplier"} for €${A.toLocaleString()}, payable in euros on Feb 1. Dollar value of €1: Nov 1 ${fx(v.r0_)}; Dec 31 ${fx(v.r1)}; Feb 1 ${fx(v.r2)}. What foreign exchange gain (loss) does Halden report ${v.ask ? "in the next year, on settlement" : "at Dec 31"}? (loss negative)`,
      fields: [num(`FX gain (loss) ${v.ask ? "on settlement" : "at Dec 31"}`, ans, [
        [-ans, "flip", v.recv ? "A receivable gains when the foreign currency strengthens." : "A payable loses when the foreign currency strengthens (Halden owes more dollars)."],
        [sign * r0(A * (v.r2 - v.r0_)), "carrying", v.ask ? "The Dec 31 remeasurement was already recognized. Measure from the Dec 31 rate." : "At Dec 31, remeasure from the transaction-date rate to the Dec 31 rate."],
      ])],
      why: `${v.recv ? "Receivable" : "Payable"} in dollars: Nov 1 ${$(A * v.r0_)}, Dec 31 ${$(A * v.r1)}, Feb 1 ${$(A * v.r2)}. ${v.ask ? "Year 2" : "Year 1"} change ${$(v.ask ? A * (v.r2 - v.r1) : A * (v.r1 - v.r0_))} → ${ans >= 0 ? "gain" : "loss"} ${$(Math.abs(ans))}, in net income.`,
      note: "FX transactions: record at spot; remeasure monetary items at each balance-sheet date and at settlement; gains/losses → net income.",
    };
  }, (v) => v.d1 !== 0 && v.d2 !== 0),

  T("FX-02", "FX", "e", "Record a foreign-currency purchase", [331, 377], { amt: rg(100, 2000, 50), rate: [0.007, 0.009, 0.013, 0.02] }, (v) => {
    const Y = v.amt * 1000;
    const usd = r0(Y * v.rate);
    return {
      text: `On Nov 15 Halden buys inventory from a Japanese supplier for ¥${Y.toLocaleString()}, payable in yen in 60 days. The spot rate is ${fx(v.rate)} per yen. Record the purchase (Halden uses a perpetual system).`,
      key: je(["Inventory", usd, 0], ["Accounts payable", 0, usd]),
      traps: [{ v: Y, kind: "raw", msg: "Record in dollars at the spot rate on the transaction date." }],
      why: `¥${Y.toLocaleString()} × ${fx(v.rate)} = ${$(usd)}.`,
      note: "FX transaction: record at the spot rate on the transaction date (not the forward rate).",
    };
  }),

  T("FX-03", "FX", "x", "Direction of FX gains and where they go", [430, 630, 656, 1716, 576, 298, 806, 365], { i: idx(6) }, (v) => {
    const q = at([
      ["Halden holds a receivable in euros. The euro weakens against the dollar by year-end. Effect?", "A foreign exchange loss in net income", [["A gain", "flip", "The euros will buy fewer dollars."], ["A loss in OCI", "class", "Transaction losses go to net income."], ["No effect until collected", "timing", "Remeasure at year-end."]]],
      ["Halden's foreign purchase produced no FX gain or loss even though rates moved. Why?", "It was denominated in U.S. dollars", [["Halden used the forward rate", "account", "Rates moving would still matter."], ["Gains went to OCI", "class", "Transaction gains go to NI."], ["The payable was current", "timing", "Current payables are remeasured too."]]],
      ["How do remeasurement and translation differences differ?", "Remeasurement → net income; translation → OCI", [["Both → net income", "class", "Translation goes to OCI."], ["Both → OCI", "class", "Remeasurement goes to NI."], ["Remeasurement → OCI; translation → NI", "flip", "Reversed."]]],
      ["Halden had a gain on a yen receivable and a loss on a euro payable. How did each currency move against the dollar?", "Both strengthened (fewer yen and fewer euros per dollar)", [["Yen weakened, euro strengthened", "flip", "A receivable gains when its currency strengthens."], ["Both weakened", "flip", "A payable loses when its currency strengthens."], ["Yen strengthened, euro weakened", "flip", "A payable loses only if the currency strengthens."]]],
      ["A UK retailer quotes the pound–dollar rate directly (domestic currency per unit of foreign). With $1.59 per £1, the direct quote in Britain is", "£0.63 per $1", [["£1.59 per $1", "flip", "Invert: 1 ÷ 1.59."], ["$1.59 per £1", "account", "That's the U.S. direct quote."], ["$0.63 per £1", "flip", "Pounds per dollar."]]],
      ["Halden's subsidiary's statements are translated, producing a $4,000 gain. Halden also has $10,000 of operating expenses on $80,000 of revenue, with $50,000 COGS. Net income?", "$20,000 (the translation gain is OCI)", [["$24,000", "class", "Translation adjustments go to OCI."], ["$30,000", "raw", "Subtract operating expenses."], ["$16,000", "flip", "It's a gain, and it's not in NI anyway."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Transaction gains/losses (and remeasurement) go to net income; translation adjustments go to OCI. Receivables gain when the foreign currency strengthens; payables lose.",
      note: "Strong foreign currency: receivable gain, payable loss. Remeasurement → NI. Translation → OCI (CTA).",
    };
  }),
];
