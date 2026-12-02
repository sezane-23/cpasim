import { $, MONTHS, T, at, idx, num, pct, pick, pvA, r0, rg, f4, ftol } from "./_kit";

export default [
  // ---------- credit losses ----------
  T("REV-01", "REV", "c", "Allowance from an aging schedule", [200, 2054, 913, 1727, 1084], {
    a: rg(40, 200, 5), b: rg(5, 40, 1), c: rg(1, 10, 1), pa: [0.01, 0.02, 0.03, 0.05], pb: [0.1, 0.15, 0.2], pc: [0.4, 0.5, 0.7], beg: rg(-3, 8, 1),
  }, (v) => {
    const k = 1000;
    const ans = r0(v.a * k * v.pa + v.b * k * v.pb + v.c * k * v.pc);
    return {
      text: `Halden's receivables aging at Dec 31:\n• 0–30 days: ${$(v.a * k)} — ${pct(v.pa)} expected loss\n• 31–90 days: ${$(v.b * k)} — ${pct(v.pb)}\n• Over 90 days: ${$(v.c * k)} — ${pct(v.pc)}\nBefore adjustment, the allowance for credit losses has a ${v.beg >= 0 ? "credit" : "debit"} balance of ${$(Math.abs(v.beg) * k)}. What allowance belongs on the balance sheet?`,
      fields: [num("Allowance for credit losses", ans, [
        [ans - v.beg * k, "carrying", "The aging gives the ENDING allowance. The unadjusted balance only matters for the expense."],
        [ans + v.beg * k, "carrying", "The aging gives the ending balance directly."],
      ])],
      why: `${pct(v.pa)} × ${$(v.a * k)} + ${pct(v.pb)} × ${$(v.b * k)} + ${pct(v.pc)} × ${$(v.c * k)} = ${$(ans)}.`,
      note: "Aging (balance-sheet approach) → target ENDING allowance. Expense = target − unadjusted balance.",
    };
  }, (v) => v.beg !== 0),

  T("REV-02", "REV", "c", "Credit loss expense for the year", [493, 1287, 913, 1361], {
    beg: rg(20, 80, 2), wo: rg(10, 90, 2), rec: rg(0, 10, 1), end: rg(30, 90, 2),
  }, (v) => {
    const k = 1000;
    const unadj = v.beg - v.wo + v.rec;
    const exp = (v.end - unadj) * k;
    return {
      text: `Halden's allowance for credit losses started the year at ${$(v.beg * k)}. During the year it wrote off ${$(v.wo * k)} of receivables and recovered ${$(v.rec * k)} previously written off. Year-end analysis says the allowance should be ${$(v.end * k)}. What is credit loss expense for the year?`,
      fields: [num("Credit loss expense", exp, [
        [(v.end - v.beg) * k, "carrying", "Adjust from the UNADJUSTED balance, after write-offs and recoveries."],
        [v.end * k, "raw", "Expense is what it takes to bring the allowance to the target."],
        [(v.end - v.beg + v.wo + v.rec) * k, "flip", "Recoveries add back to the allowance, so they reduce the needed expense."],
      ])],
      why: `Unadjusted: ${$(v.beg * k)} − ${$(v.wo * k)} + ${$(v.rec * k)} = ${$(unadj * k)}. Expense = ${$(v.end * k)} − ${$(unadj * k)} = ${$(exp)}.`,
      note: "Allowance: beginning − write-offs + recoveries + expense = ending. Solve for expense.",
    };
  }, (v) => v.end - (v.beg - v.wo + v.rec) > 0),

  T("REV-03", "REV", "x", "What write-offs and recoveries do", [225, 359, 385, 1030, 650], { i: idx(4) }, (v) => {
    const q = at([
      ["Halden writes off a $6,000 customer balance against the allowance. What's the effect?", "Receivables and the allowance both fall; net income and working capital are unchanged", [["Net income falls by $6,000", "account", "The expense was recognized when the allowance was built."], ["Working capital falls by $6,000", "amount", "Gross AR and the allowance fall together: net AR doesn't change."], ["Only the allowance falls", "account", "The receivable is removed too."]]],
      ["A customer pays $2,000 Halden had written off last year. What happens in the accounts?", "The receivable and allowance are reinstated, then cash is collected: the allowance ends up higher", [["Credit loss expense is reduced", "account", "Under the allowance method the recovery goes back to the allowance."], ["A gain is recorded", "account", "No gain: reinstate and collect."], ["Accounts receivable rises at year-end", "amount", "It's reinstated and immediately collected: no net change to AR."]]],
      ["Which entry decreases Halden's allowance for credit losses?", "Writing off a specific receivable", [["Recording credit loss expense", "flip", "Expense increases the allowance."], ["Collecting a previously written-off account", "flip", "A recovery increases the allowance."], ["Making a credit sale", "account", "Sales don't touch the allowance directly."]]],
      ["Halden records its year-end credit loss provision. What happens to the gross accounts receivable balance?", "Nothing: the provision goes to the allowance", [["It falls by the provision", "account", "Gross AR changes only on write-off or collection."], ["It rises", "flip", "The provision doesn't touch gross AR."], ["It's replaced by the net amount", "account", "Gross AR and the allowance are kept separately."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Allowance method: expense when estimated (Dr expense, Cr allowance). Write-off: Dr allowance, Cr AR (no NI effect). Recovery: reinstate (Dr AR, Cr allowance), then collect.",
      note: "Write-off: net AR unchanged. Recovery: allowance up. Provision: allowance up, expense up, gross AR unchanged.",
    };
  }),

  // ---------- factoring & notes ----------
  T("REV-04", "REV", "c", "Cash from factoring without recourse", [2099, 665, 2333, 1100], {
    ar: rg(40, 300, 5), hold: [0.05, 0.1], fee: [0.03, 0.04, 0.05],
  }, (v) => {
    const A = v.ar * 1000;
    const cash = r0(A * (1 - v.hold - v.fee));
    return {
      text: `To speed up cash, Halden factors ${$(A)} of receivables without recourse. The factor holds back ${pct(v.hold)} for returns and allowances and charges a ${pct(v.fee)} fee on the gross amount. How much cash does Halden receive now?`,
      fields: [num("Cash received", cash, [
        [r0(A * (1 - v.fee)), "allocate", "The holdback is retained by the factor until returns are known."],
        [r0(A * (1 - v.hold)), "allocate", "The factor's fee comes out too."],
        [r0(A * (1 - v.hold) * (1 - v.fee)), "allocate", "The fee is on the gross receivables, not the amount after holdback."],
      ])],
      why: `${$(A)} − holdback ${$(A * v.hold)} − fee ${$(A * v.fee)} = ${$(cash)}. Without recourse = a sale: the factor bears credit risk; the fee is a loss on sale and the holdback is a receivable from the factor.`,
      note: "Factoring w/o recourse = sale. Cash = gross − holdback − fee. Holdback → receivable from factor.",
    };
  }),

  T("REV-05", "REV", "c", "Discount a note receivable at the bank", [696, 871, 2095], {
    face: rg(20, 600, 10), r: [0, 0.06, 0.08, 0.1, 0.12], term: [6, 9, 12], held: [2, 3, 4], bank: [0.1, 0.12, 0.14],
  }, (v) => {
    const F = v.face * 1000;
    const mat = F + F * v.r * v.term / 12;
    const rem = v.term - v.held;
    const disc = mat * v.bank * rem / 12;
    const ans = r0(mat - disc);
    return {
      text: `Halden holds a ${$(F)}, ${v.term}-month ${v.r ? `${pct(v.r)} interest-bearing` : "noninterest-bearing"} note from a customer. After ${v.held} months it discounts the note at its bank at ${pct(v.bank)}. How much cash does Halden receive?`,
      fields: [num("Cash proceeds", ans, [
        [r0(F - F * v.bank * rem / 12), "raw", "The bank discounts the MATURITY value (face + all interest), not the face."],
        [r0(mat - mat * v.bank * v.term / 12), "timing", `The bank holds the note only for the remaining ${rem} months.`],
        [r0(mat), "raw", "Subtract the bank's discount."],
      ])],
      why: `Maturity value ${$(mat)}. Discount ${$(mat)} × ${pct(v.bank)} × ${rem}/12 = ${$(disc)}. Proceeds ${$(ans)}.`,
      note: "Discounting: maturity value − (maturity value × bank rate × months remaining/12).",
    };
  }),

  T("REV-06", "REV", "c", "Interest income on a note recorded at present value", [1527, 1915, 1375, 613, 1703, 490, 823], {
    face: rg(100, 900, 50), yrs: [2, 3, 4], r: [0.08, 0.1, 0.12], fee: rg(0, 10, 2),
  }, (v) => {
    const F = v.face * 1000;
    const pv = r0(F * Math.pow(1 + v.r, -v.yrs));
    const inc = r0(pv * v.r);
    return {
      text: `Halden sells land and accepts a ${$(F)} noninterest-bearing note due in ${v.yrs} years. Similar notes yield ${pct(v.r)}. The note is recorded at its present value of ${$(pv)}. What interest income does Halden report in the first year?`,
      fields: [num("Interest income", inc, [
        [r0(F * v.r), "carrying", "Interest is earned on the carrying amount (present value), not the face."],
        [0, "raw", "A noninterest-bearing note still earns imputed interest."],
        [r0((F - pv) / v.yrs), "allocate", "Use the effective interest method, not straight-line."],
      ])],
      why: `${$(pv)} × ${pct(v.r)} = ${$(inc)}. The discount amortizes into interest income.`,
      note: "Noninterest note (non-trade, > 1 yr): record at PV; interest income = carrying amount × market rate.",
    };
  }),

  T("REV-07", "REV", "c", "Gain when equipment is sold for a long-term note", [405], {
    pmt: rg(5, 20, 1), n: [5, 8, 10], r: [0.08, 0.1, 0.12], cv: rg(20, 80, 5),
  }, (v) => {
    const P = v.pmt * 1000;
    const pv = r0(P * f4(pvA(v.r, v.n)));
    const gain = pv - v.cv * 1000;
    return {
      text: `Halden sells used equipment (carrying amount ${$(v.cv * 1000)}) for a noninterest-bearing note: ${v.n} annual payments of ${$(P)}, the first due in a year. The market rate is ${pct(v.r)} (PV of an ordinary annuity, ${v.n} periods: ${f4(pvA(v.r, v.n))}; annuity due: ${f4(pvA(v.r, v.n - 1) + 1)}). What gain (loss) on the sale does Halden report?`,
      fields: [num("Gain (loss)", gain, [
        [P * v.n - v.cv * 1000, "raw", "Measure the selling price at the note's present value."],
        [r0(P * f4(pvA(v.r, v.n - 1) + 1)) - v.cv * 1000, "timing", "The first payment is in a year: ordinary annuity."],
      ], ftol(pv))],
      why: `PV = ${$(P)} × ${f4(pvA(v.r, v.n))} = ${$(pv)} − carrying ${$(v.cv * 1000)} = ${$(gain)}.`,
      note: "Sale for a note: price = PV of payments at market rate. Gain = PV − carrying amount.",
    };
  }),

  T("REV-08", "REV", "c", "Cash received after trade and cash discounts", [933], {
    list: rg(2, 20, 1), t1: [0.3, 0.2], t2: [0.2, 0.1], cd: [0.02, 0.01], fr: rg(100, 500, 50),
  }, (v) => {
    const L = v.list * 1000;
    const inv = L * (1 - v.t1) * (1 - v.t2);
    const ans = r0(inv * (1 - v.cd) + v.fr);
    return {
      text: `Halden sells goods with a list price of ${$(L)}, less trade discounts of ${pct(v.t1)} and ${pct(v.t2)} (in sequence), terms ${v.cd * 100}/10, n/30. It also prepaid ${$(v.fr)} of freight that the customer reimburses (not subject to discount). The customer pays within 10 days. How much does Halden collect?`,
      fields: [num("Cash collected", ans, [
        [r0(L * (1 - v.t1 - v.t2) * (1 - v.cd) + v.fr), "allocate", "Chain discounts apply one after another, not added together."],
        [r0((inv + v.fr) * (1 - v.cd)), "allocate", "The cash discount doesn't apply to freight."],
        [r0(inv + v.fr), "raw", "Paid within 10 days: the cash discount applies."],
      ])],
      why: `${$(L)} × ${(1 - v.t1).toFixed(2)} × ${(1 - v.t2).toFixed(2)} = ${$(inv)}; × ${(1 - v.cd).toFixed(2)} = ${$(inv * (1 - v.cd))}; + freight ${$(v.fr)} = ${$(ans)}.`,
      note: "Trade discounts: chained, never recorded. Cash discount: on the invoice net of trade discounts, not on freight.",
    };
  }),

  T("REV-09", "REV", "x", "Pledging, assigning and affiliate receivables", [209, 1728, 425], { i: idx(2) }, (v) => ({
    text: v.i === 0
      ? "Halden pledges its receivables as collateral for a bank loan; it keeps collecting them and the bank can't sell them. How is this reported?"
      : "Halden has a $200,000 receivable from Carr (an affiliate it doesn't consolidate) and $150,000 from Winn (a consolidated subsidiary). What affiliate receivable appears in Halden's consolidated balance sheet?",
    fields: [pick("Answer", v.i === 0 ? "No entry to receivables; disclose the pledge" : "$200,000 from Carr", [
      [v.i === 0 ? "Remove the receivables and record a sale" : "$350,000", v.i === 0 ? "account" : "allocate", v.i === 0 ? "Pledging isn't a sale: Halden keeps the receivables." : "Intercompany balances with consolidated subsidiaries are eliminated."],
      [v.i === 0 ? "Reclassify them as restricted cash" : "$150,000 from Winn", v.i === 0 ? "class" : "allocate", v.i === 0 ? "They're still receivables." : "Winn is consolidated, so that balance is eliminated."],
      [v.i === 0 ? "Net the receivables against the loan" : "$0: all affiliate balances are eliminated", v.i === 0 ? "class" : "allocate", v.i === 0 ? "No netting." : "Only balances with consolidated entities are eliminated."],
    ])],
    why: v.i === 0 ? "Pledging (general collateral) doesn't move receivables off the books; it's disclosed." : "Consolidation eliminates intercompany balances with subsidiaries only.",
    note: v.i === 0 ? "Pledge: disclose only. Factor w/o recourse: sale." : "Eliminate intercompany balances only within the consolidated group.",
  })),

  // ---------- revenue recognition ----------
  T("REV-10", "REV", "x", "Five-step model: obligations, modifications and costs", [342, 540, 1537, 530, 1479, 633, 734, 1427], { i: idx(5) }, (v) => {
    const q = at([
      ["Halden sells equipment with two years of support. How is revenue recognized?", "Allocate the price to each performance obligation and recognize each as it's satisfied: equipment at delivery, support over two years", [["All at delivery", "timing", "Support is a separate obligation satisfied over time."], ["All over two years", "timing", "The equipment is distinct and delivered at once."], ["When the customer pays", "timing", "Revenue follows satisfaction of obligations, not payment."]]],
      ["Which is NOT part of deciding whether a promised good is distinct?", "Whether it's similar in nature to other goods in the contract", [["The customer can benefit from it on its own or with readily available resources", "account", "That's one of the distinctness tests."], ["It's separately identifiable from other promises", "account", "That's the other distinctness test."], ["It isn't highly interdependent with other promises", "account", "Interdependence is part of 'separately identifiable'."]]],
      ["A customer adds more product to a Halden contract. When is the modification a separate contract?", "When it adds distinct goods at their standalone selling prices", [["Whenever the price changes", "account", "Price changes alone don't make a separate contract."], ["When it's agreed in writing", "account", "Form doesn't decide it."], ["Never: modifications always adjust the original contract", "account", "Distinct goods at standalone prices are a separate contract."]]],
      ["Halden pays a $25,000 sales commission only because a contract was signed, plus salaries of its sales team and ads. Which costs are capitalized as costs of obtaining the contract?", "Only the commission", [["Commission and salaries", "account", "Salaries are paid whether or not the contract is won: expense."], ["All three", "account", "Ads and salaries aren't incremental."], ["None: all expensed", "account", "Incremental costs expected to be recovered are capitalized (unless amortization ≤ 1 year)."]]],
      ["Halden wants an output method for measuring progress on a contract. Which fits?", "Milestones reached", [["Costs incurred to date vs total costs", "class", "That's an input method."], ["Labor hours used", "class", "Input method."], ["Materials consumed", "class", "Input method."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Five steps: contract → performance obligations (distinct) → price → allocate → recognize as satisfied. Incremental costs of obtaining a contract are capitalized. Output methods measure value delivered (units, milestones, surveys).",
      note: "Distinct = capable of being distinct + separately identifiable. Output methods: milestones, units delivered. Input: costs, hours.",
    };
  }),

  T("REV-11", "REV", "c", "Unearned revenue on season tickets", [2024, 310, 1165, 502, 647], {
    seats: rg(2, 20, 1), price: rg(200, 600, 20), games: [8, 10, 12, 15], played: rg(2, 7, 1), ask: idx(2),
  }, (v) => {
    const total = v.seats * 1000 * v.price;
    const earned = r0(total * v.played / v.games);
    const left = total - earned;
    return {
      text: `Halden sponsors a local team and handles its ticket office. ${(v.seats * 1000).toLocaleString()} season tickets were sold and collected at $${v.price} each for ${v.games} home games. By Dec 31, ${v.played} home games have been played (plus several away games). ${v.ask ? "What unearned revenue remains at Dec 31?" : "How much revenue has been earned?"}`,
      fields: [num(v.ask ? "Unearned revenue" : "Revenue earned", v.ask ? left : earned, [
        [v.ask ? earned : left, "flip", v.ask ? "That's the part earned. Unearned = games not yet played." : "That's the part still owed to fans."],
        [v.ask ? total : 0, "timing", v.ask ? "Some games have already been played." : "Revenue is earned game by game."],
      ])],
      why: `${$(total)} ÷ ${v.games} = ${$(total / v.games)} per game. Earned ${v.played} games = ${$(earned)}; unearned ${$(left)}. Away games don't matter.`,
      note: "Cash before performance → contract liability (unearned revenue), released as each obligation is satisfied.",
    };
  }),

  T("REV-12", "REV", "c", "Revenue on a contract recognized over time", [2080, 1056, 487, 652, 1275, 1081], {
    price: rg(5, 30, 1), est: rg(60, 90, 2), inc1: rg(15, 45, 5), inc2: rg(20, 40, 5), bill: rg(10, 60, 5), y: idx(2),
  }, (v) => {
    const M = 100_000;
    const P = v.price * 10 * M / 10, E = P * v.est / 100;
    const c1 = E * v.inc1 / 100, c2 = E * v.inc2 / 100;
    const gp1 = r0((c1 / E) * (P - E));
    const gp2 = r0(((c1 + c2) / E) * (P - E)) - gp1;
    const ans = v.y ? gp2 : gp1;
    return {
      text: `Halden contracts to build a distribution center for ${$(P)} and estimates total costs of ${$(E)}, recognizing revenue over time based on costs incurred. Costs incurred: Year 1 ${$(c1)}, Year 2 ${$(c2)} (estimate unchanged). Billings in Year 1 were ${$(P * v.bill / 100)}. What gross profit does Halden recognize in Year ${v.y + 1}?`,
      fields: [num(`Year ${v.y + 1} gross profit`, ans, [
        [r0(((v.y ? c1 + c2 : c1) / E) * (P - E)), "carrying", v.y ? "Subtract the profit already recognized in Year 1." : "Year 1 cumulative is Year 1's profit."],
        [r0(P * v.bill / 100 - c1), "raw", "Billings don't drive revenue: progress (costs incurred ÷ total costs) does."],
        [r0(v.y ? c2 / E * P : c1 / E * P), "raw", "That's revenue. Gross profit = revenue − costs."],
      ])],
      why: v.y ? `Cumulative ${pct((c1 + c2) / E)} × ${$(P - E)} = ${$(gp1 + gp2)} − Year 1 ${$(gp1)} = ${$(gp2)}.` : `${$(c1)} ÷ ${$(E)} = ${pct(c1 / E)} × expected profit ${$(P - E)} = ${$(gp1)}.`,
      note: "Over-time GP: cumulative % complete × total expected GP − GP already recognized. Billings are irrelevant.",
    };
  }, (v) => v.inc1 + v.inc2 < 100),

  T("REV-13", "REV", "x", "Loss contracts and point-in-time contracts", [453, 466, 796, 909, 1275], { i: idx(3) }, (v) => {
    const q = at([
      ["Halden recognizes revenue on a construction contract at a point in time (completion). When is revenue recognized relative to billings?", "At completion, regardless of whether billings are collected or exceed costs", [["When billings are collected", "timing", "Billings and collections don't drive recognition."], ["When billings exceed costs", "timing", "Revenue is recognized at completion."], ["As costs are incurred", "timing", "That's over time."]]],
      ["Halden now expects one contract (point in time) to lose $20,000 and another to earn $50,000, both incomplete. What gross profit (loss) does it recognize this year?", "A $20,000 loss: expected losses are recognized immediately; the profit waits for completion", [["$30,000 profit", "timing", "Profits are deferred until completion under this method."], ["$0 until completion", "timing", "Expected losses are recognized immediately."], ["$50,000 profit", "timing", "Profits wait; losses don't."]]],
      ["An anticipated loss appears on a long-term contract. How does it affect income under the over-time and point-in-time methods?", "Income decreases now under both methods", [["Only the over-time method shows a loss", "timing", "Both recognize the full expected loss immediately."], ["Neither, until completion", "timing", "Expected losses are recognized when known."], ["Income increases under point in time", "flip", "A loss decreases income."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Expected losses on a contract are recognized in full as soon as they're known, under either method. Profits follow the method: over time as progress is made, or at completion.",
      note: "Contract loss → recognize ENTIRE expected loss now (both methods). Profit → over time or at completion.",
    };
  }),

  T("REV-14", "REV", "c", "Membership fees earned over time", [309, 890], { m: rg(200, 600, 10), fee: rg(5, 20, 1), start: [4, 6, 7, 9] }, (v) => {
    const total = v.m * v.fee * 1000;
    const months = 12 - v.start + 1;
    const ans = r0(total * months / 12);
    return {
      text: `Halden's wholesale club sold ${v.m.toLocaleString()} one-year memberships at $${(v.fee * 1000).toLocaleString()} each, all starting ${MONTHS[v.start - 1]} 1. What membership revenue does Halden recognize this calendar year?`,
      fields: [num("Membership revenue", ans, [
        [total, "timing", "Membership revenue is earned over the 12-month term."],
        [r0(total * (months - 1) / 12), "timing", `Count ${MONTHS[v.start - 1]} through December: ${months} months.`],
      ])],
      why: `${$(total)} × ${months}/12 = ${$(ans)}.`,
      note: "Membership/subscription fees: recognize ratably over the term.",
    };
  }),

  T("REV-15", "REV", "c", "Bill-and-hold units", [1871], { units: rg(2, 8, 1), price: rg(80, 150, 5), held: rg(1, 9, 1), paid: rg(30, 90, 10) }, (v) => {
    const k = 1000;
    const total = v.units * k * v.price;
    const ans = total;
    return {
      text: `Halden contracts to sell ${(v.units * k).toLocaleString()} desks at $${v.price} each. By Dec 31 it has delivered ${(v.units * k - v.held * 100).toLocaleString()}; the other ${(v.held * 100).toLocaleString()} are finished, inspected and accepted by the customer, segregated in Halden's warehouse at the customer's request, and ready to ship. The customer has paid ${pct(v.paid / 100)} of the price. What revenue does Halden recognize this year?`,
      fields: [num("Revenue", ans, [
        [(v.units * k - v.held * 100) * v.price, "timing", "Bill-and-hold units meet the criteria (substantive reason, identified, ready, can't be redirected): control has passed."],
        [r0(total * v.paid / 100), "raw", "Cash received doesn't measure revenue."],
      ])],
      why: `All ${(v.units * k).toLocaleString()} units transferred control → ${$(total)}.`,
      note: "Bill-and-hold: revenue when the customer has control: reason for the arrangement, units identified & separate, ready for delivery, can't be used for others.",
    };
  }),

  T("REV-16", "REV", "x", "Disclosing major customers", [964], {}, () => ({
    text: "Two customers each provide more than 10% of Halden's revenue. What must Halden disclose?",
    fields: [pick("Disclose", "The total revenue from each such customer and the segment(s) reporting it; names aren't required", [
      ["The customers' names", "account", "Names aren't required."], ["Nothing: it's competitive information", "amount", "Major customers (≥ 10% of revenue) must be disclosed."], ["Only the combined percentage", "amount", "Disclose the amount from each."],
    ])],
    why: "If revenue from a single external customer is 10% or more of total revenue, disclose that fact, the amount from each, and the segment(s).",
    note: "Major customer ≥ 10% of revenue: disclose amount per customer + segment, not the name.",
  })),

  T("REV-17", "REV", "c", "Franchise fee asset", [1442], { fee: rg(20, 100, 5), yrs: [5, 10, 20], roy: [0.03, 0.05] }, (v) => {
    const F = v.fee * 1000;
    const ans = r0(F - F / v.yrs);
    return {
      text: `Halden pays ${$(F)} up front for a ${v.yrs}-year franchise to run a branded store, plus ${pct(v.roy)} of monthly sales as continuing fees. After one year, what is the franchise asset's carrying amount?`,
      fields: [num("Franchise asset", ans, [[F, "timing", "Amortize the up-front fee over the franchise term."], [r0(F - F / v.yrs - F * v.roy), "class", "Continuing fees are expensed as incurred; they don't touch the asset."]])],
      why: `${$(F)} − one year's amortization ${$(F / v.yrs)} = ${$(ans)}. Royalties are expensed.`,
      note: "Franchisee: capitalize the initial fee, amortize over the term; continuing fees → expense.",
    };
  }),

  // ---------- consignments & goods in transit ----------
  T("REV-18", "REV", "c", "Consignor's profit on a consignment", [231, 762, 1090, 284], {
    units: rg(10, 40, 5), cost: rg(500, 2000, 100), ship: rg(2, 10, 1), sold: [0.25, 0.4, 0.5, 0.6, 0.75], price: [1.4, 1.5, 1.6], comm: [0.1, 0.15], ads: rg(1, 6, 1),
  }, (v) => {
    const n = v.units * 10;
    const cost = n * v.cost;
    const freight = v.ship * 1000;
    const soldN = n * v.sold;
    const sales = r0(soldN * v.cost * v.price);
    const cogs = r0((cost + freight) * v.sold);
    const commission = r0(sales * v.comm);
    const profit = sales - cogs - commission - v.ads * 1000;
    return {
      text: `Halden ships ${n} heaters (cost $${v.cost.toLocaleString()} each) to a dealer on consignment and pays ${$(freight)} of freight to get them there. The dealer sells ${pct(v.sold)} of them for ${$(sales)} total, keeps a ${pct(v.comm)} commission, and is reimbursed ${$(v.ads * 1000)} for local advertising. What profit does Halden earn on the consignment this year?`,
      fields: [num("Consignment profit", profit, [
        [sales - r0(cost * v.sold) - freight - commission - v.ads * 1000, "allocate", "Freight to the consignee is an inventory cost: only the sold units' share is expensed now."],
        [sales - r0(cost * v.sold) - commission - v.ads * 1000, "allocate", "Freight to the dealer is part of inventory cost and goes to COGS as units sell."],
        [sales - cogs - v.ads * 1000, "raw", "Subtract the dealer's commission."],
      ])],
      why: `Sales ${$(sales)} − COGS (cost + freight) × ${pct(v.sold)} = ${$(cogs)} − commission ${$(commission)} − advertising ${$(v.ads * 1000)} = ${$(profit)}.`,
      note: "Consignor: inventory stays on its books (incl. freight to consignee); revenue when consignee sells; commission & ads are expenses.",
    };
  }, (v) => (v.units * 10 * v.sold) % 1 === 0),

  T("REV-19", "REV", "x", "Who owns consigned goods", [846, 284, 686, 210, 1536, 1499, 2038], { i: idx(4) }, (v) => {
    const q = at([
      ["Halden ships goods to a dealer on consignment. What entry does Halden make for revenue at shipment?", "None: no sale until the dealer sells to a customer", [["Record the sale at shipment", "timing", "Control hasn't passed: the dealer is an agent."], ["Record a receivable from the dealer", "timing", "No receivable until the goods are sold."], ["Record deferred revenue", "account", "No cash has been received."]]],
      ["Halden acts as consignee for a supplier's rugs and sells some. What does Halden report?", "Commission revenue only; the rugs never appear in Halden's inventory", [["The full selling price as revenue", "account", "Halden is an agent: report the commission, net."], ["The unsold rugs as inventory", "account", "The consignor owns them."], ["Both inventory and gross revenue", "account", "Neither: Halden is just an agent."]]],
      ["Which consignor costs are added to the cost of consigned inventory?", "Insurance and freight to get the goods to the consignee", [["Commissions advanced to the consignee", "account", "Commissions are selling costs when the goods sell."], ["Advertising by the consignee", "account", "Selling expense."], ["Freight to deliver sold goods to end customers", "account", "Freight-out is a selling expense."]]],
      ["As consignee, Halden pays the freight to receive a consignor's goods. How does it record the payment?", "As a receivable from the consignor", [["As inventory", "account", "Halden doesn't own the goods."], ["As freight expense", "account", "The consignor bears this cost."], ["As commission revenue", "account", "It's a reimbursable cost, not revenue."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "On consignment the consignor keeps title and inventory (including costs to get goods to the consignee) until the consignee sells. The consignee earns a commission and holds no inventory.",
      note: "Consignor: inventory + freight-in to consignee; revenue at consignee's sale. Consignee: commission only.",
    };
  }),

  T("REV-20", "REV", "c", "Year-end inventory with goods in transit", [1023, 356, 1404, 1258], {
    wh: rg(200, 600, 10), inFob: rg(20, 150, 2), inDest: rg(20, 150, 2), outFob: rg(20, 120, 2), outDest: rg(20, 120, 2), cin: rg(10, 60, 2), cout: rg(10, 60, 2),
  }, (v) => {
    const k = 1000;
    const ans = (v.wh + v.inFob + v.outDest + v.cout) * k;
    return {
      text: `Halden's Dec 31 warehouse count (at cost) is ${$(v.wh * k)}, which includes ${$(v.cin * k)} of goods held on consignment for a supplier. Not in the count:\n• Purchases shipped FOB shipping point, in transit: ${$(v.inFob * k)}\n• Purchases shipped FOB destination, in transit: ${$(v.inDest * k)}\n• Sales shipped Dec 30 FOB shipping point: ${$(v.outFob * k)}\n• Sales shipped Dec 30 FOB destination, arriving Jan 3: ${$(v.outDest * k)}\n• Halden goods out with consignees: ${$(v.cout * k)}\nWhat is Halden's correct inventory?`,
      fields: [num("Inventory", ans - v.cin * k, [
        [ans, "account", "Goods held for a supplier on consignment aren't Halden's."],
        [ans - v.cin * k + v.inDest * k, "timing", "Purchases shipped FOB destination belong to the seller until they arrive."],
        [ans - v.cin * k + v.outFob * k, "timing", "Sales shipped FOB shipping point belong to the buyer once shipped."],
        [ans - v.cin * k - v.outDest * k, "timing", "Sales shipped FOB destination are still Halden's until delivered."],
        [ans - v.cin * k - v.cout * k, "account", "Goods out on consignment still belong to Halden."],
      ])],
      why: `${$(v.wh * k)} − consigned-in ${$(v.cin * k)} + inbound FOB shipping ${$(v.inFob * k)} + outbound FOB destination ${$(v.outDest * k)} + consigned-out ${$(v.cout * k)} = ${$(ans - v.cin * k)}.`,
      note: "FOB shipping point: buyer owns in transit. FOB destination: seller owns in transit. Consigned goods: consignor owns.",
    };
  }),

  T("REV-21", "REV", "c", "Revenue on goods shipped with a right of return", [], { sales: rg(100, 600, 10), rp: [0.04, 0.05, 0.08, 0.1], gm: [0.3, 0.4] }, (v) => {
    const k = 1000;
    const S = v.sales * k;
    const ans = r0(S * (1 - v.rp));
    return {
      text: `Halden ships ${$(S)} of goods to retailers in December with a right to return unsold items within 60 days. Based on experience, ${pct(v.rp)} will come back. What net revenue does Halden recognize?`,
      fields: [num("Net revenue", ans, [[S, "amount", "Exclude expected returns: record a refund liability for them."], [r0(S * v.rp), "flip", "That's the refund liability."]])],
      why: `${$(S)} − expected returns ${$(S * v.rp)} = ${$(ans)}. Refund liability ${$(S * v.rp)}; an asset for goods expected back at cost.`,
      note: "Right of return: revenue net of expected returns; refund liability + return asset (at cost less recovery costs).",
    };
  }),
];
