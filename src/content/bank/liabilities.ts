import { $, T, at, idx, num, pct, pick, r0, rg, f4, ftol } from "./_kit";

export default [
  // ---------- contingencies ----------
  T("LIAB-01", "DEBT", "x", "Accrue, disclose, or ignore a loss contingency", [216, 746, 1164, 738, 1869, 683, 1015, 1692, 2136, 2224, 605, 834], { i: idx(5) }, (v) => {
    const q = at([
      ["A customer sues Halden. Counsel says a loss is reasonably possible and estimates $40,000–$90,000.", "Disclose the nature and the range; don't accrue", [["Accrue $40,000, the low end", "timing", "Accrual needs a probable loss. Reasonably possible → disclose only."], ["Accrue $65,000, the midpoint", "timing", "Not probable, so nothing is accrued."], ["Neither accrue nor disclose", "amount", "Reasonably possible losses must be disclosed."]]],
      ["Halden guarantees a loan to one of its officers. The chance it ever pays is remote.", "Disclose the guarantee, even though the loss is remote", [["Accrue the full guaranteed amount", "timing", "Remote → no accrual."], ["Ignore it, since it's remote", "amount", "Guarantees are disclosed even when remote."], ["Accrue half the guarantee", "amount", "No accrual for a remote loss."]]],
      ["Halden's union has threatened a strike next year. Which treatment fits?", "No accrual: a general business risk, not a loss contingency to recognize", [["Accrue estimated lost profits", "timing", "Future operating losses and general risks aren't accrued."], ["Accrue a liability for possible wage increases", "timing", "No obligation exists at year-end."], ["Restate the year's revenue", "class", "Nothing happened to this year's revenue."]]],
      ["Counsel says Halden will probably lose a lawsuit; the loss can be reasonably estimated.", "Accrue the loss and disclose it", [["Disclose only", "timing", "Probable + estimable → accrue."], ["Wait until judgment", "timing", "Accrue when probable and estimable, not at judgment."], ["Record it in OCI", "class", "A litigation loss goes to net income."]]],
      ["Halden faces three suits: one probable ($5M estimate), one reasonably possible ($2M), one remote ($1M). How much is accrued?", "$5 million, for the probable suit only", [["$7 million", "amount", "Only probable losses are accrued; the possible one is disclosed."], ["$8 million", "amount", "Remote losses aren't accrued or (usually) disclosed."], ["$0, until settled", "timing", "Probable and estimable losses are accrued now."]]],
    ] as const, v.i);
    return {
      text: q[0] + " What's the right treatment?",
      fields: [pick("Treatment", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Probable + reasonably estimable → accrue (and disclose). Reasonably possible → disclose. Remote → nothing, except guarantees, which are disclosed.",
      note: "Loss contingency: probable = accrue; reasonably possible = disclose; remote = ignore (guarantees: disclose).",
    };
  }),

  T("LIAB-02", "DEBT", "c", "Accrue a probable loss given a range", [336, 1505, 1890, 2106, 2163, 2389], {
    lo: rg(100, 600, 50), hi: rg(700, 2000, 100), best: rg(0, 1, 1), mid: rg(0, 100, 10),
  }, (v) => {
    const lo = v.lo * 1000, hi = v.hi * 1000;
    const b = r0((lo + (hi - lo) * (0.3 + v.mid / 250)) / 10000) * 10000;
    const ans = v.best ? b : lo;
    return {
      text: `Halden will probably lose a lawsuit. Counsel estimates the loss at ${$(lo)} to ${$(hi)}${v.best ? `, with ${$(b)} as the most likely amount` : ", and no amount in the range is more likely than another"}. After year-end, but before issuance, the plaintiff offers to settle for ${$(r0((lo + hi) / 2 / 10000) * 10000)}. What does Halden accrue under U.S. GAAP?`,
      fields: [num("Accrued liability", ans, [
        [hi, "amount", v.best ? "Accrue the best estimate in the range." : "When no amount is better than another, accrue the minimum."],
        [r0((lo + hi) / 2 / 10000) * 10000, "amount", "The settlement offer isn't an agreement, and GAAP doesn't use the midpoint (IFRS does)."],
        [v.best ? lo : b, "amount", v.best ? "There is a best estimate, so use it rather than the minimum." : "No amount is more likely, so use the minimum."],
      ])],
      why: v.best ? `Probable with a best estimate → accrue ${$(b)}; disclose the possible additional loss.` : `No best estimate → accrue the minimum ${$(lo)} and disclose the range.`,
      note: "Probable loss range: best estimate, else the MINIMUM (U.S. GAAP). IFRS uses the midpoint.",
    };
  }),

  T("LIAB-03", "DEBT", "x", "Gain contingencies", [190, 192, 574, 646, 872, 1610, 519, 2033], { i: idx(4) }, (v) => {
    const q = at([
      "Halden won a $300,000 judgment; the defendant has appealed. How does Halden report it at year-end?",
      "Halden will probably collect $150,000 in an insurance recovery that's still being negotiated. How is it reported?",
      "A court ruled for Halden in a patent suit, and the defendant settled after the statements were issued. What goes in the year-end statements?",
      "Halden lost a suit at trial ($50,000 accrued) but won on appeal; the plaintiff appeals again and counsel now thinks Halden won't pay. Its own countersuit for $30,000 is pending. What asset and liability appear?",
    ], v.i);
    return {
      text: q,
      fields: [pick("Report", v.i === 3 ? "No asset and no liability" : "Disclose it, but don't recognize a gain", [
        [v.i === 3 ? "Asset $30,000, liability $50,000" : "Recognize the gain now since it's probable", "timing", "Gain contingencies aren't recognized until realized, even if probable."],
        [v.i === 3 ? "Asset $0, liability $50,000" : "Recognize the gain net of tax", "amount", v.i === 3 ? "The loss is no longer probable, so the accrual is reversed." : "Not recognized at all until realized."],
        [v.i === 3 ? "Asset $30,000, liability $0" : "Record a receivable for the expected amount", "account", "No receivable until the gain is realized."],
      ])],
      why: "Gain contingencies are recognized only when realized (or realizable). They may be disclosed, carefully. Losses are accrued only while probable.",
      note: "Gain contingency: don't recognize until realized; disclose if probable, without misleading.",
    };
  }),

  T("LIAB-04", "DEBT", "x", "Events after the balance sheet date", [403, 525, 1063, 1253, 289, 1535], { i: idx(4) }, (v) => {
    const q = at([
      ["A fire destroys Halden's warehouse on Jan 20, before the statements are issued.", "Disclose the event and an estimate of its effect; don't adjust year-end balances", [["Adjust year-end inventory", "timing", "The fire happened after year-end: a nonrecognized subsequent event."], ["Ignore it", "amount", "A material event after year-end must be disclosed."], ["Accrue the loss at Dec 31", "timing", "The condition didn't exist at the balance sheet date."]]],
      ["A lawsuit filed in October is settled on Jan 15 for more than the amount Halden accrued.", "Adjust the accrual to the settlement amount at Dec 31 and disclose", [["Disclose only", "timing", "The suit existed at year-end. The settlement is evidence about that condition, so it's a recognized event."], ["Record the extra loss next year", "timing", "It goes in this year's statements because the condition existed at year-end."], ["No change; the original estimate stands", "amount", "Better evidence before issuance updates the estimate."]]],
      ["A major customer, already struggling at year-end, files for bankruptcy on Feb 2, before issuance.", "Adjust the year-end allowance for credit losses", [["Disclose only", "timing", "The customer's weakness existed at year-end: recognized subsequent event."], ["Ignore it", "amount", "It affects year-end receivables."], ["Record the loss in Year 2", "timing", "It updates the year-end estimate."]]],
      ["After year-end Halden issues new shares and buys another company, before issuance.", "Disclose both; don't adjust the year-end statements", [["Adjust year-end equity", "timing", "These transactions happened after year-end."], ["Ignore both", "amount", "Material post-year-end transactions are disclosed."], ["Adjust for the acquisition only", "timing", "Neither condition existed at year-end."]]],
    ] as const, v.i);
    return {
      text: q[0] + " How should Halden handle it?",
      fields: [pick("Treatment", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Recognized subsequent events give evidence about conditions that existed at the balance sheet date → adjust. Nonrecognized events arise after → disclose if material.",
      note: "Condition existed at year-end → adjust. Arose after → disclose.",
    };
  }),

  T("LIAB-05", "DEBT", "c", "Premium and coupon liability", [408, 435, 751], {
    sold: rg(50, 200, 10), rate: [0.4, 0.5, 0.6], per: [2, 4, 5], cost: [1.5, 2, 2.5, 3], cust: [0.5, 1], red: rg(10, 40, 5),
  }, (v) => {
    const units = v.sold * 1000;
    const expected = units * v.rate;
    const prizes = expected / v.per;
    const redeemed = v.red * 1000 / v.per;
    const net = v.cost - v.cust;
    const ans = r0((prizes - redeemed) * net);
    return {
      text: `Halden puts a coupon in each of ${units.toLocaleString()} boxes sold this year. Customers mail in ${v.per} coupons plus $${v.cust.toFixed(2)} for a prize that costs Halden $${v.cost.toFixed(2)}. Halden expects ${pct(v.rate)} of coupons to be redeemed; ${(v.red * 1000).toLocaleString()} coupons have come in so far. What premium liability belongs on the year-end balance sheet?`,
      fields: [num("Premium liability", ans, [
        [r0((prizes - redeemed) * v.cost), "raw", "Use Halden's net cost per prize: subtract what the customer pays."],
        [r0((expected - v.red * 1000) * net), "allocate", `It takes ${v.per} coupons to claim one prize.`],
        [r0(prizes * net), "carrying", "Subtract the prizes already claimed."],
      ])],
      why: `Expected coupons ${expected.toLocaleString()} ÷ ${v.per} = ${prizes.toLocaleString()} prizes; less ${redeemed.toLocaleString()} claimed; × net cost $${net.toFixed(2)} = ${$(ans)}.`,
      note: "Premium liability = (expected prizes − prizes claimed) × (cost − customer payment).",
    };
  }, (v) => v.sold * 1000 * v.rate > v.red * 1000 && (v.sold * 1000 * v.rate) % v.per === 0 && (v.red * 1000) % v.per === 0),

  T("LIAB-06", "DEBT", "x", "Loss on a purchase commitment", [1087, 1685], { i: idx(2) }, (v) => ({
    text: v.i === 0
      ? "Halden has a noncancelable contract to buy copper next year at a fixed price. By year-end the market price has fallen well below the contract price, and the loss is probable and measurable. What should Halden do?"
      : "Halden's warehouse was destroyed by flood in December; insurance will reimburse it, but the amount won't be settled until spring. How is the expected recovery treated?",
    fields: [pick("Treatment", v.i === 0 ? "Recognize the loss and an accrued liability now, and disclose" : "Use contingency guidance: recognize the recovery only to the extent of the loss when probable; any excess is a gain contingency", [
      [v.i === 0 ? "Disclose only, since no copper has been received" : "Recognize the full expected recovery as a gain now", "timing", v.i === 0 ? "A probable, measurable loss on a firm commitment is recognized now." : "A gain beyond the loss isn't recognized until realized."],
      [v.i === 0 ? "Record the loss when the copper is received" : "Ignore it until cash arrives", "timing", v.i === 0 ? "Recognize it in the period the price falls." : "A probable recovery up to the loss is recognized."],
      [v.i === 0 ? "Reduce inventory now" : "Record the recovery in OCI", "account", v.i === 0 ? "There's no inventory yet; it's a liability for the commitment." : "Insurance recoveries go to net income."],
    ])],
    why: v.i === 0 ? "Firm, noncancelable purchase commitments: recognize probable losses when the market falls below contract price (Dr Loss, Cr Accrued liability)." : "Involuntary conversions use contingency accounting: recoveries up to the loss when probable; excess gains when realized.",
    note: v.i === 0 ? "Purchase commitment loss: Dr Loss / Cr Liability, in the period of the price decline." : "Insurance recovery: loss recovery when probable; gain portion when realized.",
  })),

  // ---------- accrued liabilities ----------
  T("LIAB-07", "DEBT", "c", "Compensated absences", [1148, 1303, 1444, 1491, 324, 894, 1799], {
    emp: rg(5, 40, 1), carry: rg(5, 15, 1), earned: [10, 15, 20], used: rg(5, 15, 1), cap: [15, 20, 25], pay: [150, 180, 200, 240],
  }, (v) => {
    const days = Math.min(v.cap, v.carry + v.earned - v.used);
    const ans = days * v.pay;
    return {
      text: `Halden's warehouse lead started the year with ${v.carry} unused vacation days, earned ${v.earned} more and took ${v.used}. Unused days vest, but no more than ${v.cap} can be carried into next year. She earns $${v.pay} a day. What accrued vacation liability does Halden report for her at year-end?`,
      fields: [num("Accrued vacation", ans, [
        [(v.carry + v.earned - v.used) * v.pay, "amount", `Days carried forward are capped at ${v.cap}.`],
        [(v.earned - v.used) * v.pay, "carrying", "Include the days carried in from last year."],
        [v.earned * v.pay, "raw", "Subtract the days she used."],
      ])],
      why: `${v.carry} + ${v.earned} − ${v.used} = ${v.carry + v.earned - v.used} days${v.carry + v.earned - v.used > v.cap ? `, capped at ${v.cap}` : ""}; × $${v.pay} = ${$(ans)}.`,
      note: "Compensated absences: accrue when earned, vested or accumulating, probable and estimable. Respect carryover caps.",
    };
  }, (v) => v.carry + v.earned - v.used > 0),

  T("LIAB-08", "DEBT", "c", "Unemployment claims you self-insure", [1224, 1631], {
    emp: rg(3, 12, 1), base: [7000, 10000, 15000], claim: [0.02, 0.03], st: [0.03, 0.05],
  }, (v) => {
    const ans = r0(v.emp * v.base * v.claim);
    return {
      text: `Instead of paying the ${pct(v.st)} state unemployment tax, Halden reimburses the state for actual claims. Halden has ${v.emp} employees; claims are paid on the first $${v.base.toLocaleString()} of wages per employee, and Halden expects claims of ${pct(v.claim)} of that wage base. No claims have been filed yet. What liability does Halden accrue?`,
      fields: [num("Accrued claims liability", ans, [
        [r0(v.emp * v.base * v.st), "raw", "Halden elected out of the tax: accrue expected claims, not the tax rate."],
        [0, "timing", "Accrue expected claims as wages are earned, even before claims are filed."],
      ])],
      why: `${v.emp} × $${v.base.toLocaleString()} × ${pct(v.claim)} = ${$(ans)}.`,
      note: "Self-insured unemployment: accrue expected claims (wage base × expected claim rate).",
    };
  }),

  T("LIAB-09", "DEBT", "c", "Payroll taxes: what's owed vs what's expense", [1349, 578], {
    gross: rg(5000, 30000, 500), fit: [0.1, 0.12, 0.15], fica: [0.0765],
  }, (v) => {
    const fit = r0(v.gross * v.fit), f = r0(v.gross * v.fica);
    const liab = fit + f + f;
    return {
      text: `Halden's weekly payroll is ${$(v.gross)} gross. It withholds ${pct(v.fit)} for income tax and 7.65% for the employees' FICA, and it owes matching employer FICA. Nothing has been remitted. What is the total payroll tax liability?`,
      fields: [num("Payroll taxes payable", liab, [
        [f, "raw", "Only employer FICA is Halden's expense, but withholdings are also liabilities until remitted."],
        [fit + f, "allocate", "Employer FICA matches the employee share: both are owed."],
      ])],
      why: `Withheld income tax ${$(fit)} + employee FICA ${$(f)} + employer FICA ${$(f)} = ${$(liab)}. Only the employer's ${$(f)} is payroll tax expense.`,
      note: "Payroll: withholdings are liabilities (not expense); employer FICA/FUTA are expense + liability.",
    };
  }),

  T("LIAB-10", "DEBT", "c", "Sales tax collected inside the receipts", [946, 1523, 1526, 2155], {
    sales: rg(20000, 80000, 1000), r: [0.05, 0.06, 0.07, 0.08], paid: rg(0, 2000, 100), i: idx(2),
  }, (v) => {
    const total = r0(v.sales * (1 + v.r));
    const tax = total - v.sales;
    const ans = tax - v.paid;
    return {
      text: `Halden's retail counter rang up ${$(total)} this month, and the register total includes the ${pct(v.r)} sales tax. Halden credited the whole amount to sales and ${v.paid ? `has remitted ${$(v.paid)} of tax so far (debited to sales tax payable)` : "hasn't remitted any tax yet"}. What should sales tax payable be?`,
      fields: [num("Sales tax payable", ans, [
        [r0(total * v.r) - v.paid, "allocate", "Back the tax out: receipts ÷ (1 + rate) = sales, and the rest is tax."],
        [tax, "carrying", "Subtract the tax already remitted."],
      ])],
      why: `Sales = ${$(total)} ÷ ${(1 + v.r).toFixed(2)} = ${$(v.sales)}; tax ${$(tax)}${v.paid ? ` − ${$(v.paid)} remitted` : ""} = ${$(ans)}. Sales tax is never revenue or expense.`,
      note: "Tax included in receipts: sales = total ÷ (1 + rate). Sales tax collected is a liability, not revenue.",
    };
  }, (v) => v.sales * v.r > v.paid + 100),

  T("LIAB-11", "DEBT", "c", "Commissions payable with a salary floor", [2158], {
    s1: rg(5, 14, 1), n1: rg(100, 300, 20), r1: [0.04, 0.05], s2: rg(10, 18, 1), n2: rg(300, 600, 50), r2: [0.05, 0.06],
  }, (v) => {
    const c1 = v.n1 * 1000 * v.r1, c2 = v.n2 * 1000 * v.r2;
    const ans = r0(Math.max(0, c1 - v.s1 * 1000) + Math.max(0, c2 - v.s2 * 1000));
    return {
      text: `Halden's two outside reps get a fixed monthly salary treated as an advance against commission; if salary exceeds commission, the excess isn't charged back. March:\n• Rep A: salary ${$(v.s1 * 1000)}, net sales ${$(v.n1 * 1000)}, commission ${pct(v.r1)}\n• Rep B: salary ${$(v.s2 * 1000)}, net sales ${$(v.n2 * 1000)}, commission ${pct(v.r2)}\nCommissions are paid the following month. What commissions payable does Halden accrue at Mar 31?`,
      fields: [num("Commissions payable", ans, [
        [r0(c1 + c2), "raw", "Salaries were advances against commission: subtract them."],
        [r0(c1 + c2 - (v.s1 + v.s2) * 1000), "allocate", "If a rep's salary exceeds commission, that rep owes nothing back. Don't net it against the other rep."],
      ])],
      why: `A: max(0, ${$(c1)} − ${$(v.s1 * 1000)}) = ${$(Math.max(0, c1 - v.s1 * 1000))}. B: max(0, ${$(c2)} − ${$(v.s2 * 1000)}) = ${$(Math.max(0, c2 - v.s2 * 1000))}. Total ${$(ans)}.`,
      note: "Commission with draw: payable = commission − advance, per person, floored at zero.",
    };
  }),

  T("LIAB-12", "DEBT", "c", "Accrue expenses by counting the days", [1294, 397, 830, 2199], {
    bill: rg(4000, 12000, 500), day: [15, 16, 20], ad: rg(200, 2000, 100), rent: rg(800, 3000, 100), pctRent: [0.03, 0.05], sales: rg(100, 400, 10),
  }, (v) => {
    const half = r0(v.rent * (31 - v.day + 1) / 31);
    const pctR = r0(v.sales * 1000 * v.pctRent);
    const ans = v.ad + half + pctR;
    return {
      text: `At Dec 31 Halden is closing its books. Unrecorded items:\n• A ${$(v.ad)} advertising invoice for December ads, received Jan 5\n• Store rent of ${$(v.rent)} a month, paid on the ${v.day}th for the month ahead; the payment covering Dec ${v.day}–Jan ${v.day - 1} hasn't been made${" "}(December's share is ${31 - v.day + 1}/31)\n• Percentage rent of ${pct(v.pctRent)} of annual sales of ${$(v.sales * 1000)}, payable Jan 31\nWhat accrued liabilities should Halden record?`,
      fields: [num("Accrued liabilities", ans, [
        [v.ad + v.rent + pctR, "timing", "Only December's days of the rent period are accrued."],
        [half + pctR, "timing", "December advertising is a December expense, even though the bill came in January."],
        [v.ad + half, "timing", "Percentage rent on this year's sales is owed for this year."],
      ])],
      why: `${$(v.ad)} + ${$(half)} + ${pct(v.pctRent)} × ${$(v.sales * 1000)} = ${$(ans)}.`,
      note: "Accrue expenses in the period incurred, regardless of when billed or paid. Prorate by days/months.",
    };
  }),

  T("LIAB-13", "DEBT", "c", "Escrow liability roll-forward", [364, 1140], {
    beg: rg(300, 900, 50), coll: rg(800, 2000, 50), paid: rg(700, 1900, 50), int: rg(20, 60, 5), fee: [0.1],
  }, (v) => {
    const ans = (v.beg + v.coll - v.paid) * 1000 + r0(v.int * 1000 * (1 - v.fee));
    return {
      text: `Halden services mortgages and holds borrowers' escrow funds for property taxes. Escrow liability started the year at ${$(v.beg * 1000)}. During the year Halden collected ${$(v.coll * 1000)} from borrowers and paid ${$(v.paid * 1000)} of taxes for them. Escrow funds earned ${$(v.int * 1000)} of interest, credited to borrowers after Halden keeps a ${pct(v.fee)} fee. What is the year-end escrow liability?`,
      fields: [num("Escrow liability", ans, [
        [(v.beg + v.coll - v.paid + v.int) * 1000, "allocate", "Halden keeps its fee: only the rest of the interest is owed to borrowers."],
        [(v.beg + v.coll - v.paid) * 1000, "raw", "Interest credited to borrowers increases what Halden owes them."],
      ])],
      why: `${$(v.beg * 1000)} + ${$(v.coll * 1000)} − ${$(v.paid * 1000)} + ${$(v.int * 1000)} × 90% = ${$(ans)}.`,
      note: "Escrow liability = beginning + collections − disbursements + interest credited to customers (net of fee).",
    };
  }, (v) => v.beg + v.coll > v.paid),

  T("LIAB-14", "DEBT", "x", "Exit costs, termination benefits and postemployment benefits", [508, 543, 542, 199, 1437], { i: idx(3) }, (v) => {
    const q = at([
      ["Halden's board approves a plan to close a branch next year. When does it recognize a liability for the exit costs?", "When the costs are incurred (a present obligation exists), not when the plan is approved", [["When the board commits to the plan", "timing", "Commitment alone doesn't create the liability under U.S. GAAP."], ["When the branch closes", "timing", "Recognize when each cost is incurred, which can be before closing."], ["At year-end, for the full plan", "timing", "Only incurred costs."]]],
      ["Halden tells 40 workers they'll each get $10,000 if they stay until the plant closes in 10 months. How is the termination benefit recognized?", "Ratably over the 10 months of required service", [["All $400,000 when the plan is communicated", "timing", "With a required stay period, recognize it over that period."], ["When the plant closes", "timing", "It's earned over the service period."], ["Disclose only", "amount", "It's a probable, estimable obligation."]]],
      ["Which is NOT a condition for accruing postemployment benefits like severance or disability?", "The former employee must stay available to answer questions", [["The obligation relates to rights that vest or accumulate", "account", "That is a condition."], ["Payment is probable", "account", "That is a condition."], ["The amount can be reasonably estimated", "account", "That is a condition."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Exit costs: recognize when incurred. One-time termination benefits with required service: over the service period. Postemployment: accrue if earned/vested, probable and estimable.",
      note: "Exit cost liability when incurred; stay bonus ratably; postemployment benefits like compensated absences.",
    };
  }),

  T("LIAB-15", "DEBT", "c", "Accrued compensation at year-end", [1227, 390, 199, 2048], {
    paid: rg(300, 700, 10), sal: rg(10, 30, 1), bonusY1: rg(100, 250, 5), bonusPrior: rg(80, 200, 5),
  }, (v) => {
    const ans = (v.paid + v.sal + v.bonusY1) * 1000;
    return {
      text: `Halden's officers' compensation account shows ${$(v.paid * 1000)} at Dec 31, Year 1 before adjustments. The ${$(v.bonusPrior * 1000)} bonus for Year 0, paid in March, Year 1, was charged to this account even though it had been accrued at Dec 31, Year 0. Not yet recorded: Dec 16–31 salaries of ${$(v.sal * 1000)} and Year 1 bonuses of ${$(v.bonusY1 * 1000)} to be paid next February. What is adjusted officers' compensation expense for Year 1?`,
      fields: [num("Officers' compensation expense", ans - v.bonusPrior * 1000, [
        [ans, "timing", "The Year 0 bonus was already expensed in Year 0; take it out of Year 1."],
        [(v.paid + v.sal) * 1000 - v.bonusPrior * 1000, "timing", "Year 1 bonuses are a Year 1 expense even if paid next year."],
        [(v.paid + v.bonusY1) * 1000 - v.bonusPrior * 1000, "timing", "Accrue the unpaid December salaries."],
      ])],
      why: `${$(v.paid * 1000)} − ${$(v.bonusPrior * 1000)} prior-year bonus + ${$(v.sal * 1000)} + ${$(v.bonusY1 * 1000)} = ${$(ans - v.bonusPrior * 1000)}.`,
      note: "Comp expense belongs in the year earned: accrue unpaid salaries and current-year bonuses; strip out prior-year bonuses paid now.",
    };
  }, (v) => v.paid > v.bonusPrior + 50),

  T("LIAB-16", "DEBT", "c", "Accounts payable cutoff", [460, 1567, 678, 509], {
    ap: rg(500, 1500, 50), unmailed: rg(50, 400, 25), transit: rg(50, 200, 10), gross: rg(80, 200, 5), disc: [0.02],
  }, (v) => {
    const net = r0(v.gross * 1000 * (1 - v.disc));
    const ans = (v.ap + v.unmailed) * 1000 + net;
    return {
      text: `Before adjustments Halden's accounts payable is ${$(v.ap * 1000)}. You find:\n• Checks for ${$(v.unmailed * 1000)} were written and recorded on Dec 29 but not mailed until Jan 10.\n• Goods costing ${$(v.transit * 1000)} were shipped FOB destination on Dec 30 and arrived Jan 4 (not recorded).\n• Goods received Dec 31 with an invoice of ${$(v.gross * 1000)}, terms 2/10, n/30, weren't recorded. Halden records purchases net of discounts.\nWhat is the correct accounts payable?`,
      fields: [num("Accounts payable", ans, [
        [ans + v.transit * 1000, "timing", "FOB destination: Halden doesn't own the goods until they arrive in January."],
        [(v.ap + v.unmailed + v.gross) * 1000, "raw", "Halden uses the net method: record the invoice net of the 2% discount."],
        [v.ap * 1000 + net, "timing", "Checks not mailed by year-end haven't paid the liability: add them back."],
      ])],
      why: `${$(v.ap * 1000)} + unmailed checks ${$(v.unmailed * 1000)} + net invoice ${$(net)} = ${$(ans)}. In-transit FOB destination goods are excluded.`,
      note: "AP cutoff: unmailed checks → still payable; FOB destination in transit → not ours yet; net method → record net of discount.",
    };
  }),

  T("LIAB-17", "DEBT", "x", "Undeclared dividends and other non-liabilities", [2036, 1567], { i: idx(2) }, (v) => ({
    text: v.i === 0
      ? "Halden has $200,000 of dividends in arrears on cumulative preferred stock; nothing has been declared. A $50,000 Year 1 bonus will be paid in February. What current liabilities arise at Dec 31?"
      : "Which features usually describe Halden's accounts payable?",
    fields: [pick("Answer", v.i === 0 ? "$50,000, the bonus only" : "No periodic interest and no collateral", [
      [v.i === 0 ? "$250,000" : "Periodic interest, secured by collateral", v.i === 0 ? "timing" : "account", v.i === 0 ? "Dividends in arrears aren't a liability until declared; disclose them." : "Trade payables don't usually bear interest or carry collateral."],
      [v.i === 0 ? "$200,000" : "Periodic interest, no collateral", v.i === 0 ? "timing" : "account", v.i === 0 ? "Arrears aren't a liability, and the bonus is." : "Interest-bearing payables are notes, not ordinary AP."],
      [v.i === 0 ? "$0" : "Secured, no interest", v.i === 0 ? "timing" : "account", v.i === 0 ? "The earned bonus is a liability now." : "Trade payables are unsecured."],
    ])],
    why: v.i === 0 ? "Dividends become a liability only when declared; arrears are disclosed. Earned bonuses are accrued." : "Accounts payable: short-term, non-interest-bearing, unsecured obligations to suppliers.",
    note: v.i === 0 ? "Preferred arrears: disclose, never accrue (until declared)." : "AP: no interest, no collateral.",
  })),

  T("LIAB-18", "DEBT", "c", "Asset retirement obligation", [1310, 1987], {
    cost: rg(5, 20, 1), yrs: [10, 15, 20, 25], r: [0.06, 0.08, 0.1], i: idx(2), actual: rg(1, 20, 1),
  }, (v) => {
    const C = v.cost * 1_000_000;
    const pv = r0(C * f4(Math.pow(1 + v.r, -v.yrs)));
    const actual = C + v.actual * 10000;
    return {
      text: v.i === 0
        ? `Halden builds a fuel depot it must dismantle in ${v.yrs} years; dismantling is expected to cost ${$(C)}. The credit-adjusted risk-free rate is ${pct(v.r)} (PV of 1 for ${v.yrs} periods: ${f4(Math.pow(1 + v.r, -v.yrs))}). At what amount does Halden record the asset retirement obligation when the depot is placed in service?`
        : `Halden's ARO has been accreted to its full ${$(C)} by the end of the depot's life. Actual dismantling costs ${$(actual)}. What loss on settlement does Halden report?`,
      fields: [num(v.i === 0 ? "ARO at placed-in-service" : "Loss on settlement", v.i === 0 ? pv : actual - C, [
        [C, v.i === 0 ? "raw" : "carrying", v.i === 0 ? "Record the ARO at fair value: the present value of the expected cost." : "The liability is settled; only the excess over the accreted ARO is a loss."],
        [v.i === 0 ? 0 : actual, v.i === 0 ? "timing" : "raw", v.i === 0 ? "Record it when the obligation arises, with the same amount capitalized to the asset." : "Only the difference from the recorded liability hits income."],
      ], v.i === 0 ? ftol(pv) : 1)],
      why: v.i === 0 ? `PV = ${$(C)} × ${f4(Math.pow(1 + v.r, -v.yrs))} = ${$(pv)}. Dr Asset / Cr ARO; no expense at inception.` : `Paid ${$(actual)} vs ARO ${$(C)} → ${$(actual - C)} loss.`,
      note: "ARO: initial = PV of expected cost, capitalized to the asset. Accretion → expense. Settlement difference → gain/loss.",
    };
  }),
];
