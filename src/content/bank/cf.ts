import { $, T, at, idx, num, pick, rg } from "./_kit";

export default [
  T("CF-01", "CF", "c", "Operating cash flow, indirect method", [191, 349, 689, 915, 920, 1005, 1412, 2188, 729, 1327, 1067, 227, 482, 515], {
    ni: rg(50, 600, 10), dep: rg(10, 150, 5), amort: rg(0, 20, 2), gain: rg(-30, 30, 5), ar: rg(-40, 40, 5), inv: rg(-40, 40, 5), pre: rg(-10, 10, 2), ap: rg(-30, 30, 5),
  }, (v) => {
    const k = 1000;
    const cfo = (v.ni + v.dep + v.amort - v.gain - v.ar - v.inv - v.pre + v.ap) * k;
    const ch = (x: number, up: string, down: string) => (x >= 0 ? `${up} ${$(x * k)}` : `${down} ${$(-x * k)}`);
    return {
      text: `Halden's net income is ${$(v.ni * k)}. It includes depreciation of ${$(v.dep * k)}${v.amort ? `, bond discount amortization of ${$(v.amort * k)}` : ""} and a ${v.gain >= 0 ? "gain" : "loss"} on the sale of equipment of ${$(Math.abs(v.gain) * k)}. Changes during the year: accounts receivable ${ch(v.ar, "up", "down")}; inventory ${ch(v.inv, "up", "down")}; prepaid expenses ${ch(v.pre, "up", "down")}; accounts payable ${ch(v.ap, "up", "down")}. Halden also bought equipment for cash and paid dividends. What is net cash from operating activities?`,
      fields: [num("Cash from operations", cfo, [
        [(v.ni + v.dep + v.amort + v.gain - v.ar - v.inv - v.pre + v.ap) * k, "flip", v.gain >= 0 ? "Subtract the gain: the cash from the sale goes in investing." : "Add back the loss."],
        [(v.ni + v.dep + v.amort - v.gain + v.ar + v.inv + v.pre - v.ap) * k, "flip", "Increases in current operating assets use cash (subtract); increases in payables provide cash (add)."],
        [(v.ni - v.gain - v.ar - v.inv - v.pre + v.ap) * k, "raw", "Add back noncash expenses like depreciation and discount amortization."],
      ])],
      why: `${$(v.ni * k)} + depreciation ${$(v.dep * k)}${v.amort ? ` + amortization ${$(v.amort * k)}` : ""} ${v.gain >= 0 ? "−" : "+"} ${$(Math.abs(v.gain) * k)} ${v.gain >= 0 ? "gain" : "loss"} − ΔAR − Δinventory − Δprepaid + ΔAP = ${$(cfo)}. Equipment purchases and dividends are investing and financing.`,
      note: "Indirect CFO: NI + noncash expenses (depr., amort., discount amort.) − gains + losses − ↑current assets + ↑current liabilities.",
    };
  }, (v) => v.gain !== 0 && v.ar !== 0 && v.ap !== 0),

  T("CF-02", "CF", "c", "Investing cash flows", [279, 554, 655, 663, 701, 718, 1382, 1494, 1804, 505, 223], {
    sellCv: rg(10, 200, 5), gain: rg(-20, 40, 5), buy: rg(20, 300, 10), note: rg(0, 200, 10), afs: rg(0, 150, 10), tb: rg(0, 100, 10), lend: rg(0, 50, 5),
  }, (v) => {
    const k = 1000;
    const proceeds = v.sellCv + v.gain;
    const cashBuy = Math.max(0, v.buy - v.note);
    const inv = (proceeds - cashBuy - v.afs - v.lend) * k;
    return {
      text: `Halden this year: sold equipment with a carrying amount of ${$(v.sellCv * k)} at a ${v.gain >= 0 ? "gain" : "loss"} of ${$(Math.abs(v.gain) * k)}; bought a building for ${$(v.buy * k)}${v.note ? `, paying ${$(cashBuy * k)} in cash and signing a ${$(Math.min(v.note, v.buy) * k)} mortgage for the rest` : " in cash"}; bought available-for-sale bonds for ${$(v.afs * k)}; bought 60-day Treasury bills for ${$(v.tb * k)}; lent ${$(v.lend * k)} to a supplier. What is net cash from (used in) investing activities? (Used = negative.)`,
      fields: [num("Investing cash flow", inv, [
        [(v.gain - cashBuy - v.afs - v.lend) * k, "raw", "Use the sale proceeds (carrying amount ± gain/loss), not the gain."],
        [(proceeds - v.buy - v.afs - v.lend) * k, "raw", "The mortgage-financed part of the building is a noncash transaction, disclosed separately."],
        [(proceeds - cashBuy - v.afs - v.tb - v.lend) * k, "class", "60-day T-bills are cash equivalents: not a cash flow."],
      ])],
      why: `Proceeds ${$(proceeds * k)} − building (cash part) ${$(cashBuy * k)} − AFS ${$(v.afs * k)} − loan made ${$(v.lend * k)} = ${$(inv)}.`,
      note: "Investing: buy/sell PP&E (cash portion only), securities (not trading/equivalents), loans made/collected. Noncash financing of assets → separate disclosure.",
    };
  }, (v) => v.sellCv + v.gain > 0 && v.note <= v.buy),

  T("CF-03", "CF", "c", "Financing cash flows", [459, 1184, 1928, 2235, 925, 1741, 1268], {
    issue: rg(0, 800, 50), repay: rg(0, 300, 10), stock: rg(0, 300, 10), divDecl: rg(10, 100, 5), divPay: rg(5, 100, 5), ts: rg(0, 100, 10), interest: rg(5, 60, 5), lease: rg(0, 40, 5),
  }, (v) => {
    const k = 1000;
    const fin = (v.issue - v.repay + v.stock - v.divPay + v.ts - v.lease) * k;
    return {
      text: `Halden this year: issued bonds for ${$(v.issue * k)}; repaid ${$(v.repay * k)} of notes principal; issued common stock for ${$(v.stock * k)}; declared dividends of ${$(v.divDecl * k)} and paid ${$(v.divPay * k)}; reissued treasury stock for ${$(v.ts * k)}; paid ${$(v.interest * k)} of interest; paid ${$(v.lease * k)} of finance-lease principal. What is net cash from financing activities?`,
      fields: [num("Financing cash flow", fin, [
        [fin - v.interest * k, "class", "Interest paid is an operating outflow under U.S. GAAP."],
        [fin + v.divPay * k - v.divDecl * k, "timing", "Use dividends paid, not declared."],
        [fin + v.lease * k, "class", "Principal payments on finance leases are financing outflows."],
      ])],
      why: `${$(v.issue * k)} − ${$(v.repay * k)} + ${$(v.stock * k)} − ${$(v.divPay * k)} + ${$(v.ts * k)} − ${$(v.lease * k)} = ${$(fin)}.`,
      note: "Financing: debt issued/repaid (principal), stock issued/bought back, dividends PAID, finance-lease principal. Interest paid = operating.",
    };
  }, (v) => v.divDecl !== v.divPay),

  T("CF-04", "CF", "x", "Classifying cash flows and disclosures", [1229, 1288, 1820, 2258, 2331, 532, 1099, 1738, 666, 1677, 1118], { i: idx(6) }, (v) => {
    const q = at([
      ["Which transaction is an investing activity for Halden?", "Collecting a note receivable from a loan it made to a related party", [["Collecting an overdue customer receivable", "class", "Customer collections are operating."], ["Receiving a tax refund", "class", "Operating."], ["Borrowing on a note payable", "class", "Financing."]]],
      ["Financing activities are best described as", "Getting resources from owners and creditors and returning them (debt principal, dividends, stock)", [["Buying and selling long-term assets", "class", "That's investing."], ["Day-to-day revenue and expense activity", "class", "That's operating."], ["Any transaction involving interest", "class", "Interest paid is operating."]]],
      ["Which must Halden disclose (not report in the body) on its indirect-method cash flow statement?", "Noncash investing and financing activities, plus interest and income taxes paid", [["Cash flow per share", "account", "Never reported."], ["The reconciliation of NI to CFO as a separate note", "account", "Under the indirect method it's already in the body."], ["Dividends declared but not paid", "account", "Only the noncash part of transactions is disclosed; unpaid dividends aren't a cash flow."]]],
      ["Halden buys a building for $100,000 cash and 50,000 shares worth $19 each. What is disclosed as a noncash investing and financing activity?", "$950,000 (the stock portion)", [["$1,050,000", "raw", "The cash part is in investing."], ["$100,000", "flip", "That's the cash part."], ["Nothing", "amount", "The stock portion must be disclosed."]]],
      ["Halden swaps old equipment plus cash for new equipment, then gets a note for the remaining balance from the dealer. What's in investing?", "Only the cash paid and cash received; the note part is noncash", [["The full fair value of the new equipment", "raw", "Only cash moves are cash flows."], ["The note as an inflow", "class", "A note is noncash."], ["Nothing: exchanges are noncash", "amount", "The cash portion is a cash flow."]]],
      ["Ending cash = beginning cash + CFO + CFI + CFF. Halden's CFO already includes NI with a $250,000 gain on a building sale. What's wrong with adding the gain again?", "The gain is a noncash adjustment: the sale proceeds belong in investing, and the gain is subtracted from CFO", [["Nothing: add it", "raw", "Double counting."], ["Gains go in financing", "class", "Asset sale proceeds are investing."], ["The gain should be added to CFO twice", "raw", "No."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Operating: day-to-day (incl. interest and taxes paid). Investing: long-term assets, securities, loans made. Financing: owners and creditors' principal. Noncash investing/financing → separate disclosure.",
      note: "CF classes: O (incl. interest/taxes), I (assets, loans made), F (debt principal, equity, dividends paid). Disclose noncash I/F, interest & taxes paid.",
    };
  }),
];
