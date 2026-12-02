import { $, MONTHS, T, at, idx, num, pick, r0, rg } from "./_kit";

const addDays = (m: number, d: number, days: number) => {
  const dt = new Date(Date.UTC(2025, m, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return `${dt.getUTCMonth() + 1}-${dt.getUTCDate()}`;
};
const label = (md: string) => { const [m, d] = md.split("-").map(Number); return `${MONTHS[m - 1]} ${d}`; };

export default [
  T("SEC-01", "SEC", "d", "SEC filing deadlines", [237, 1045, 1098, 1155], { f: idx(3), form: idx(2), q: idx(3) }, (v) => {
    const filer = at(["large accelerated filer", "accelerated filer", "non-accelerated filer"], v.f);
    const tenK = at([60, 75, 90], v.f), tenQ = at([40, 40, 45], v.f);
    const qEnd: [number, number] = at([[2, 31], [5, 30], [8, 30]] as [number, number][], v.q);
    const due = v.form ? addDays(qEnd[0], qEnd[1], tenQ) : addDays(11, 31, tenK);
    const wrong = v.form ? addDays(qEnd[0], qEnd[1], tenQ === 40 ? 45 : 40) : addDays(11, 31, tenK === 60 ? 75 : 60);
    return {
      text: v.form
        ? `Halden is a ${filer} with a calendar year. Its quarter ends ${MONTHS[qEnd[0]]} ${qEnd[1]}. What is the last day to file the Form 10-Q? (e.g. Aug 9)`
        : `Halden is a ${filer} with a Dec 31 year-end. What is the last day to file its Form 10-K? (non-leap year; e.g. Mar 1)`,
      fields: [{ k: "f0", label: "Deadline", date: due, traps: [{ date: wrong, kind: "timing" as const, msg: v.form ? "10-Q: 40 days for large accelerated and accelerated filers; 45 days for everyone else." : "10-K: 60 days (large accelerated), 75 (accelerated), 90 (non-accelerated)." }] }],
      why: v.form ? `10-Q due ${tenQ} days after quarter-end: ${label(due)}.` : `10-K due ${tenK} days after year-end: ${label(due)}.`,
      note: "10-K: 60 / 75 / 90 days (large accelerated / accelerated / other). 10-Q: 40 / 40 / 45 days. 8-K: 4 business days.",
    };
  }),

  T("SEC-02", "SEC", "x", "Which SEC form", [859, 988, 1141, 1223, 1539, 1545, 1618, 1189], { i: idx(5) }, (v) => {
    const q = at([
      ["Halden's audited annual financial statements are filed on", "Form 10-K", [["Form 10-Q", "account", "Quarterly, reviewed (not audited)."], ["Form 8-K", "account", "Current events."], ["Form S-1", "account", "Registration of new securities."]]],
      ["Halden's condensed, reviewed quarterly statements are filed on", "Form 10-Q", [["Form 10-K", "account", "Annual."], ["Form 8-K", "account", "Current events."], ["Form 20-F", "account", "Foreign private issuers' annual report."]]],
      ["Halden completes a significant acquisition paid partly in stock. Which form reports the event?", "Form 8-K", [["Form 10-Q", "account", "Not the vehicle for a current event."], ["Form S-1", "account", "For registering a new offering."], ["Form 10-K", "account", "Annual."]]],
      ["Which event does NOT require a Form 8-K?", "Releasing regular quarterly results that are in the 10-Q", [["Change in auditors", "account", "8-K item."], ["Completing a significant acquisition", "account", "8-K item."], ["Bankruptcy or receivership", "account", "8-K item."]]],
      ["Which companies must present EPS?", "Public entities, including those filing to issue securities in a public market", [["All companies", "account", "Private companies aren't required to."], ["Only companies on major exchanges", "amount", "Also those in the process of going public."], ["Only companies with convertible securities", "account", "No."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "10-K: annual, audited. 10-Q: quarterly, reviewed, condensed (quarter-end and prior year-end balance sheets). 8-K: material current events within 4 business days. S-1: registration.",
      note: "10-K annual (audited) · 10-Q quarterly (reviewed) · 8-K current events · S-1 registration.",
    };
  }),

  T("SEC-03", "SEC", "x", "Subsequent events: the evaluation period", [416, 835, 931, 1438, 2066], { sec: idx(2) }, (v) => ({
    text: `All approvals for Halden's statements were received Jan 24; the statements were widely distributed (filed) Jan 29. Halden ${v.sec ? "files with the SEC" : "is a private company"}. Through what date are subsequent events evaluated, and must Halden disclose that date?`,
    fields: [pick("Answer", v.sec ? "Jan 29 (issued); an SEC filer doesn't disclose the evaluation date" : "Jan 24 (available to be issued); the date must be disclosed", [
      [v.sec ? "Jan 24; disclose it" : "Jan 29; disclose it", "timing", v.sec ? "SEC filers evaluate through the date the statements are issued (filed)." : "Non-SEC entities evaluate through the date the statements are available to be issued."],
      [v.sec ? "Jan 29; disclose it" : "Jan 24; no disclosure needed", "account", v.sec ? "SEC filers don't disclose the date." : "Non-SEC entities disclose the date."],
      ["Dec 31; no disclosure needed", "timing", "Evaluation runs past year-end."],
    ])],
    why: "SEC filers: through issuance (widely distributed), no date disclosure. Others: through 'available to be issued' (GAAP-complete form, all approvals obtained), with the date disclosed.",
    note: "SEC filer → issued date, not disclosed. Non-SEC → available-to-be-issued date, disclosed.",
  })),

  T("SEC-04", "SEC", "c", "Income on the income tax basis", [461, 535, 702, 1577, 544], {
    taxable: rg(200, 900, 10), exempt: rg(10, 60, 5), life: rg(0, 100, 10), fines: rg(5, 40, 5), meals: rg(2, 20, 1), ask: idx(2),
  }, (v) => {
    const k = 1000;
    const ni = (v.taxable + v.exempt + v.life - v.fines - v.meals) * k;
    return {
      text: `Halden's subsidiary prepares income-tax-basis statements. Taxable income is ${$(v.taxable * k)}. Not in taxable income: municipal interest ${$(v.exempt * k)}; life insurance proceeds ${$(v.life * k)}; nondeductible fines ${$(v.fines * k)}; the nondeductible portion of meals ${$(v.meals * k)}. What net income is reported on the tax-basis statements?`,
      fields: [num("Tax-basis net income", ni, [
        [v.taxable * k, "account", "Tax-basis statements show all revenues and expenses, including exempt income and nondeductible expenses."],
        [(v.taxable + v.exempt + v.life) * k, "account", "Nondeductible expenses (fines, meals) are still expenses in the statements."],
      ])],
      why: `${$(v.taxable * k)} + exempt ${$((v.exempt + v.life) * k)} − nondeductible ${$((v.fines + v.meals) * k)} = ${$(ni)}.`,
      note: "Tax basis: recognize like the return, but SHOW everything: exempt revenue as revenue, nondeductible expenses as expenses.",
    };
  }),

  T("SEC-05", "SEC", "x", "Special purpose frameworks", [222, 480, 591, 601, 640, 892, 1668, 616, 730], { i: idx(6) }, (v) => {
    const q = at([
      ["Halden's subsidiary uses the modified cash basis. Which statement title is appropriate?", "Statement of revenues collected and expenses paid", [["Statement of comprehensive income", "account", "That title implies GAAP."], ["Income statement", "account", "Accrual-style title."], ["Balance sheet", "account", "Use 'statement of assets and liabilities arising from cash transactions'."]]],
      ["How are nondeductible meals reported in tax-basis statements?", "As expenses in arriving at net income", [["Excluded from the statements", "account", "All expenses are shown."], ["As a direct charge to equity", "class", "Through net income."], ["In a separate category before gross income", "class", "They're ordinary expenses."]]],
      ["Where does tax-exempt interest go in tax-basis statements?", "As revenue (shown separately or disclosed)", [["Excluded", "account", "Exempt income is still revenue."], ["Directly to equity", "class", "Through income."], ["Netted against expenses", "class", "Shown as revenue."]]],
      ["Which statement is optional in tax-basis financial statements?", "The statement of cash flows", [["The statement of revenues and expenses", "account", "Required."], ["The statement of assets, liabilities and equity", "account", "Required."], ["The summary of significant accounting policies", "account", "Required: it explains the basis."]]],
      ["Which modification is allowed in a modified cash basis?", "Capitalizing and depreciating fixed assets (and recording inventory)", [["Accruing all revenues and expenses", "account", "That's accrual GAAP, not modified cash."], ["Recording deferred taxes", "account", "Not a typical modification."], ["Using fair value for everything", "account", "No."]]],
      ["Which disclosure is required with special purpose framework statements?", "A summary of significant accounting policies describing the basis and how it differs from GAAP", [["A reconciliation to GAAP net income", "amount", "Not required."], ["A GAAP balance sheet too", "amount", "No."], ["Segment information", "amount", "Not required."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Special purpose frameworks (cash, modified cash, tax, regulatory, contractual): titles must not imply GAAP; policies note describes the basis; cash flow statement optional.",
      note: "SPF: non-GAAP titles, describe basis in policies, cash flows optional; tax basis shows exempt revenue & nondeductible expenses.",
    };
  }),

  T("SEC-06", "SEC", "c", "Deferred tax on a pushdown step-up", [322, 657], { up: rg(20, 200, 10), r: [0.2, 0.21, 0.25] }, (v) => {
    const k = 1000;
    const ans = r0(v.up * k * v.r);
    return {
      text: `Ridgeway applies pushdown accounting: its assets are stepped up ${$(v.up * k)} above their tax bases (the acquisition was a stock purchase, so tax bases don't change). At ${(v.r * 100).toFixed(0)}%, what deferred tax does Ridgeway record?`,
      fields: [num("Deferred tax liability", ans, [[v.up * k, "raw", "Multiply the difference by the rate."], [-ans, "flip", "Book basis above tax basis → future taxable amounts → DTL."]])],
      why: `${$(v.up * k)} × ${(v.r * 100).toFixed(0)}% = ${$(ans)} DTL.`,
      note: "Asset book basis > tax basis → DTL (and the reverse → DTA).",
    };
  }),
];
