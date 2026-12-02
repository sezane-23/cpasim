import { $, MONTHS, T, at, idx, num, pct, pick, r0, rg } from "./_kit";

export default [
  // ---------- equity method ----------
  T("INVST-01", "INVST", "c", "Equity method: carrying amount and income", [445, 529, 684, 1007, 958, 972, 1300, 2197, 698], {
    cost: rg(100, 600, 10), p: [0.2, 0.25, 0.3, 0.4], ni: rg(40, 300, 10), div: rg(10, 120, 5), mo: [12, 6, 9], ask: idx(2),
  }, (v) => {
    const k = 1000;
    const inc = r0(v.p * v.ni * k * v.mo / 12);
    const dv = r0(v.p * v.div * k);
    const cv = v.cost * k + inc - dv;
    return {
      text: `Halden buys ${pct(v.p)} of Copperline's voting stock for ${$(v.cost * k)} on ${MONTHS[12 - v.mo]} 1, gaining significant influence (cost equals its share of book value). Copperline earns ${$(v.ni * k)} for the full year (evenly) and pays ${$(v.div * k)} of dividends in December. What is Halden's ${v.ask ? "investment balance at Dec 31" : "investment income for the year"}?`,
      fields: [num(v.ask ? "Investment balance" : "Equity-method income", v.ask ? cv : inc, v.ask ? [
        [v.cost * k + inc, "account", "Dividends received reduce the investment under the equity method."],
        [v.cost * k + inc + dv, "flip", "Dividends are a return of investment: subtract them."],
        [v.cost * k + r0(v.p * v.ni * k) - dv, "timing", `Only the income earned after ${MONTHS[12 - v.mo]} 1 counts.`],
      ] : [
        [dv, "account", "Under the equity method, dividends aren't income: they reduce the investment."],
        [inc - dv, "account", "Don't subtract dividends from income."],
        [r0(v.p * v.ni * k), "timing", `Only the months after the purchase (${v.mo}) count.`],
      ])],
      why: `Income = ${pct(v.p)} × ${$(v.ni * k)} × ${v.mo}/12 = ${$(inc)}. Balance = ${$(v.cost * k)} + ${$(inc)} − dividends ${$(dv)} = ${$(cv)}.`,
      note: "Equity method: + share of investee income (from acquisition date), − share of dividends. Dividends are NOT income.",
    };
  }),

  T("INVST-02", "INVST", "c", "Equity method with a fair-value step-up", [721, 903, 1124], {
    p: [0.25, 0.3, 0.4], ni: rg(80, 400, 10), plant: rg(20, 200, 10), life: [5, 10, 20], invy: rg(0, 40, 5),
  }, (v) => {
    const k = 1000;
    const ans = r0(v.p * v.ni * k - v.p * v.plant * k / v.life - v.p * v.invy * k);
    return {
      text: `Halden pays more than book value for ${pct(v.p)} of Ridgeway because Ridgeway's plant is worth ${$(v.plant * k)} more than its book value (${v.life}-year remaining life)${v.invy ? ` and its inventory ${$(v.invy * k)} more (all sold this year)` : ""}. Ridgeway's net income is ${$(v.ni * k)}. What equity-method income does Halden report?`,
      fields: [num("Equity-method income", ans, [
        [r0(v.p * v.ni * k), "allocate", "Amortize Halden's share of the fair-value excess."],
        [r0(v.p * v.ni * k - v.plant * k / v.life - v.invy * k), "allocate", "Only Halden's share of the excess is amortized."],
        [r0(v.p * v.ni * k - v.p * v.plant * k / v.life), "allocate", "The inventory step-up is expensed as the inventory is sold."],
      ])],
      why: `${pct(v.p)} × ${$(v.ni * k)} − ${pct(v.p)} × ${$(v.plant * k)}/${v.life}${v.invy ? ` − ${pct(v.p)} × ${$(v.invy * k)}` : ""} = ${$(ans)}.`,
      note: "Equity method excess: amortize share of FV step-ups (plant over life, inventory when sold); goodwill not amortized.",
    };
  }),

  T("INVST-03", "INVST", "c", "Goodwill inside an equity-method investment", [908, 1885, 1761, 516, 639], {
    p: [0.2, 0.25, 0.3, 0.4], bv: rg(400, 1500, 50), up: rg(0, 300, 25), prem: rg(10, 200, 10),
  }, (v) => {
    const k = 1000;
    const fvNA = (v.bv + v.up) * k;
    const price = r0(v.p * fvNA + v.prem * k);
    const gw = price - r0(v.p * fvNA);
    return {
      text: `Halden pays ${$(price)} for ${pct(v.p)} of Copperline. Copperline's net assets have a book value of ${$(v.bv * k)}; its land is worth ${$(v.up * k)} more than book. What implied goodwill is included in Halden's investment?`,
      fields: [num("Equity-method goodwill", gw, [
        [price - r0(v.p * v.bv * k), "carrying", "Compare with Halden's share of FAIR value of the net assets, not book value."],
        [price - fvNA, "allocate", "Use Halden's share of the net assets."],
      ])],
      why: `Share of FV: ${pct(v.p)} × ${$(fvNA)} = ${$(v.p * fvNA)}. Goodwill = ${$(price)} − ${$(v.p * fvNA)} = ${$(gw)}. It's not amortized or separately tested; the whole investment is tested for other-than-temporary impairment.`,
      note: "Equity-method goodwill = cost − share of FV of net assets. Not amortized, not tested separately.",
    };
  }),

  T("INVST-04", "INVST", "x", "When to use the equity method", [714, 476, 584, 1143, 1735, 2151, 253, 1312, 838, 864], { i: idx(5) }, (v) => {
    const q = at([
      ["Halden owns 15% of a supplier and has two of its seven board seats. Which method?", "Equity method: significant influence, even below 20%", [["Fair value method", "account", "Influence, not the percentage alone, decides."], ["Consolidation", "account", "No control."], ["Cost method", "account", "Influence → equity method."]]],
      ["Halden owns 25% of an investee but has no board seats, no influence, and its attempts to get information are refused. Which method?", "Fair value (no significant influence despite 25%)", [["Equity method, because it's over 20%", "account", "The 20% is a presumption that evidence can overcome."], ["Consolidation", "account", "No control."], ["Proportionate consolidation", "account", "Not used here."]]],
      ["Halden owns: 40% of Anton's nonvoting preferred; 25% of Barb's voting common; 75% of Charles's common. Which investments use the equity method?", "Barb only", [["Anton and Barb", "account", "Nonvoting preferred gives no influence."], ["Charles only", "account", "75% is control: consolidate."], ["All three", "account", "Only Barb."]]],
      ["An equity-method investee has big losses and Halden's investment hits zero (no guarantees). The investee later returns to profit. When does Halden resume the equity method?", "When its share of income equals the share of losses it didn't recognize", [["Immediately", "timing", "First cover the unrecognized losses."], ["Never", "timing", "It resumes once the losses are made up."], ["When dividends resume", "timing", "Dividends don't decide it."]]],
      ["Which must Halden disclose about an equity-method investment?", "Its accounting policy for the investment", [["The investee's full financial statements", "amount", "Summarized information may be required, not full statements."], ["The investee's tax returns", "account", "No."], ["Nothing beyond the balance", "amount", "Policy, percentage, and differences are disclosed."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Significant influence (presumed at 20–50% of voting stock, but evidence decides) → equity method. Control → consolidate. Neither → fair value.",
      note: "Equity method = significant influence via VOTING stock (board seats, policy input). % is only a presumption.",
    };
  }),

  T("INVST-05", "INVST", "c", "Dividend income across investment types", [273, 2262, 1031, 1271, 427, 634, 731, 1859, 993, 1106, 1096, 1834], {
    eqp: [0.25, 0.3], eqd: rg(50, 200, 10), smp: [0.02, 0.05, 0.1], smd: rg(100, 600, 50), pref: rg(10, 80, 5), pp: [0.5, 0.75], sd: idx(2),
  }, (v) => {
    const k = 1000;
    const ans = r0(v.smp * v.smd * k + v.pp * v.pref * k);
    return {
      text: `Halden's holdings: ${pct(v.eqp)} of Seco's common (equity method), which paid ${$(v.eqd * k)} of dividends; ${pct(v.smp)} of Bow's common (no influence), which declared ${$(v.smd * k)} of dividends; ${pct(v.pp)} of Seco's nonvoting preferred, which paid ${$(v.pref * k)} of preferred dividends.${v.sd ? " Bow also distributed a 10% stock dividend." : ""} What dividend income does Halden report?`,
      fields: [num("Dividend income", ans, [
        [ans + r0(v.eqp * v.eqd * k), "account", "Dividends from an equity-method investee reduce the investment; they aren't income."],
        [r0(v.smp * v.smd * k), "account", "Preferred stock isn't under the equity method: its dividends are income."],
      ])],
      why: `Bow ${pct(v.smp)} × ${$(v.smd * k)} + preferred ${pct(v.pp)} × ${$(v.pref * k)} = ${$(ans)}.${v.sd ? " Stock dividends aren't income." : ""}`,
      note: "Dividend income: from fair-value (and preferred) investments. Equity-method dividends → reduce investment. Stock dividends → no income.",
    };
  }),

  // ---------- debt & equity securities ----------
  T("INVST-06", "INVST", "x", "Classifying debt securities", [243, 383, 1243, 1993, 1010, 1517, 224, 2233, 737], { i: idx(5) }, (v) => {
    const q = at([
      ["Halden buys corporate bonds it has the positive intent and ability to hold to maturity. How are they measured?", "Amortized cost (held-to-maturity)", [["Fair value through net income", "class", "That's trading."], ["Fair value through OCI", "class", "That's available-for-sale."], ["Lower of cost or market", "class", "Not for debt securities."]]],
      ["Halden buys bonds planning to hold them about five years and then sell, though maturity is 20 years. Classification?", "Available-for-sale", [["Held-to-maturity", "class", "It plans to sell before maturity."], ["Trading", "class", "Not bought for short-term profit."], ["Cash equivalent", "class", "Maturity is far beyond 3 months."]]],
      ["Halden holds debt securities it plans to sell next year, classified as AFS. At what amount are they reported?", "Fair value", [["Amortized cost", "carrying", "AFS is at fair value."], ["Lower of cost or fair value", "carrying", "Fair value either way."], ["Face value", "carrying", "Fair value."]]],
      ["How are unrealized gains on trading debt securities and HTM securities reported?", "Trading: in earnings. HTM: not recognized", [["Both in earnings", "class", "HTM is at amortized cost."], ["Both in OCI", "class", "Trading goes to earnings."], ["Trading in OCI, HTM in earnings", "flip", "Reversed."]]],
      ["Halden's HTM bonds, bought at a premium, now trade at a discount. The most likely cause?", "Market interest rates have risen", [["Rates have fallen", "flip", "Falling rates push bond prices up."], ["The issuer declared a stock dividend", "account", "Irrelevant to bond prices."], ["The issuer will call the bonds at a premium", "account", "A call premium wouldn't push the price below par."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Debt securities: HTM (amortized cost), trading (FV through NI), AFS (FV through OCI). Equity securities: FV through NI (with a measurement alternative if no readily determinable FV).",
      note: "HTM: amortized cost. Trading: FV-NI. AFS: FV-OCI. Equity: FV-NI.",
    };
  }),

  T("INVST-07", "INVST", "c", "Unrealized gains: income vs OCI", [905, 1496, 477, 878, 1162, 1415, 538, 627, 2313, 320], {
    tc: rg(50, 300, 10), tf: rg(40, 350, 10), ac: rg(50, 300, 10), af: rg(40, 350, 10), ec: rg(5, 50, 1), ef: rg(5, 60, 1),
  }, (v) => {
    const k = 1000;
    const ni = (v.tf - v.tc + v.ef - v.ec) * k;
    return {
      text: `Halden's year-end portfolio (all bought this year):\n• Trading debt securities: cost ${$(v.tc * k)}, fair value ${$(v.tf * k)}\n• Available-for-sale debt securities: cost ${$(v.ac * k)}, fair value ${$(v.af * k)} (no credit loss)\n• Equity securities (readily determinable FV, no influence): cost ${$(v.ec * k)}, fair value ${$(v.ef * k)}\nWhat net unrealized gain (loss) goes in net income?`,
      fields: [num("Unrealized gain (loss) in NI", ni, [
        [ni + (v.af - v.ac) * k, "class", "AFS debt fair value changes go to OCI."],
        [(v.tf - v.tc) * k, "class", "Equity securities are at fair value through net income too."],
      ])],
      why: `Trading ${$((v.tf - v.tc) * k)} + equity ${$((v.ef - v.ec) * k)} = ${$(ni)}. AFS ${$((v.af - v.ac) * k)} → OCI.`,
      note: "Through NI: trading debt + all equity securities. Through OCI: AFS debt (non-credit changes).",
    };
  }, (v) => v.af !== v.ac && v.tf !== v.tc && v.ef !== v.ec),

  T("INVST-08", "INVST", "c", "Credit losses on debt investments", [1204, 2300, 658, 878, 469, 368], {
    face: rg(200, 900, 50), prem: rg(-30, 40, 5), pv: rg(60, 98, 1), fv: rg(70, 105, 1), afs: idx(2),
  }, (v) => {
    const k = 1000;
    const ac = (v.face + v.prem) * k;
    const pvcf = r0(v.face * k * v.pv / 100);
    const fvv = r0(v.face * k * v.fv / 100);
    const credit = Math.max(0, ac - pvcf);
    const ans = v.afs ? Math.min(credit, Math.max(0, ac - fvv)) : credit;
    return {
      text: `Halden holds a ${v.afs ? "available-for-sale" : "held-to-maturity"} bond: face ${$(v.face * k)}, amortized cost ${$(ac)}. The issuer's credit has deteriorated: the present value of expected cash flows is ${$(pvcf)}; fair value is ${$(fvv)}. What allowance for credit losses does Halden record?`,
      fields: [num("Credit loss allowance", ans, [
        [Math.max(0, v.face * k - pvcf), "carrying", "Measure against amortized cost, not face."],
        ...(v.afs ? [[credit, "amount", "For AFS, the credit loss allowance can't exceed the amount by which fair value is below amortized cost."] as [number, "amount", string]] : []),
        [Math.max(0, ac - fvv), v.afs ? "allocate" : "carrying", v.afs ? "The credit loss is measured with expected cash flows; fair value only caps it." : "HTM credit losses use expected cash flows (CECL), not fair value."],
      ])],
      why: v.afs ? `Credit loss = AC ${$(ac)} − PV of cash flows ${$(pvcf)} = ${$(credit)}, capped at AC − FV = ${$(Math.max(0, ac - fvv))} → ${$(ans)}.` : `CECL: AC ${$(ac)} − PV of expected cash flows ${$(pvcf)} = ${$(credit)}.`,
      note: "HTM: allowance = AC − PV expected CF. AFS: same, but capped at AC − FV (fair value floor); rest of the decline → OCI.",
    };
  }, (v) => v.face * v.pv / 100 < v.face + v.prem),

  T("INVST-09", "INVST", "c", "Trading securities: realized and unrealized", [1386, 1162], {
    cost: rg(50, 200, 5), fv1: rg(40, 220, 5), sale: rg(40, 230, 5), c2: rg(20, 100, 5), f2: rg(15, 120, 5),
  }, (v) => {
    const k = 1000;
    const realized = (v.sale - v.fv1) * k;
    const unreal = (v.f2 - v.c2) * k;
    const ans = realized + unreal;
    return {
      text: `Halden's trading portfolio: Security A, bought last year for ${$(v.cost * k)}, was marked to ${$(v.fv1 * k)} at last year-end and sold this year for ${$(v.sale * k)}. Security B was bought this year for ${$(v.c2 * k)}; its fair value at year-end is ${$(v.f2 * k)}. What total gain (loss) goes in this year's income?`,
      fields: [num("Gain (loss) in income", ans, [
        [(v.sale - v.cost) * k + unreal, "carrying", "Last year's fair-value change was already in last year's income: measure from the year-end carrying amount."],
        [realized, "raw", "Include this year's unrealized change on B."],
      ])],
      why: `A: ${$(v.sale * k)} − ${$(v.fv1 * k)} = ${$(realized)}. B: ${$(v.f2 * k)} − ${$(v.c2 * k)} = ${$(unreal)}. Total ${$(ans)}.`,
      note: "Trading/FV-NI: each year's income = change from LAST CARRYING AMOUNT (FV), realized or not.",
    };
  }, (v) => v.cost !== v.fv1),

  T("INVST-10", "INVST", "x", "Fair value option and instrument disclosures", [473, 564, 1487, 974], { i: idx(3) }, (v) => {
    const q = at([
      ["How does the fair value option work for Halden's financial instruments?", "It's elected instrument by instrument, for the whole instrument, and is irrevocable", [["It applies to all instruments of a type at once", "allocate", "It's elected instrument by instrument."], ["It can be applied to specific risks only", "allocate", "Whole instrument, not risks."], ["It can be revoked each year", "timing", "The election is irrevocable."]]],
      ["Which must Halden disclose for its financial instruments?", "Carrying amount and fair value (with the hierarchy level)", [["Original cost only", "amount", "Fair value is required too."], ["Fair value only for assets", "amount", "Liabilities too."], ["Nothing if they're held to maturity", "amount", "Fair value is still disclosed."]]],
      ["Halden holds 10,000 shares quoted at $40 on an exchange; a model gives $42. What is fair value?", "$400,000 (Level 1 quoted price for identical shares)", [["$420,000", "account", "Level 1 inputs take priority over models."], ["Average of the two", "account", "Use the highest-priority input."], ["Cost", "account", "Fair value, not cost."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Fair value option: instrument-by-instrument, whole instrument, irrevocable; changes through earnings. Level 1 quotes are used without adjustment when available.",
      note: "FVO: per instrument, irrevocable. Disclose CV + FV + level. Level 1 wins.",
    };
  }),

  // ---------- consolidation ----------
  T("INVST-11", "INVST", "x", "Consolidated equity basics", [262, 296, 323, 372, 875, 959, 1717, 1947, 2056, 407, 685, 1675], { i: idx(6) }, (v) => {
    const q = at([
      ["After Halden buys 100% of Ridgeway, what amounts of Ridgeway's common stock and retained earnings appear in the consolidated balance sheet?", "$0 and $0: the subsidiary's equity is eliminated", [["Ridgeway's balances added to Halden's", "allocate", "Sub equity is eliminated against the investment."], ["Only Ridgeway's retained earnings", "allocate", "Both are eliminated."], ["Ridgeway's equity at fair value", "allocate", "Eliminated, not remeasured."]]],
      ["Halden uses the equity method on its own books for its subsidiary. Consolidated retained earnings equal", "Halden's own retained earnings", [["Halden's + Ridgeway's retained earnings", "allocate", "The sub's earnings are already in Halden's via the equity method."], ["Ridgeway's retained earnings", "allocate", "No."], ["Halden's minus Ridgeway's", "allocate", "No."]]],
      ["Where is the noncontrolling interest presented in Halden's consolidated balance sheet?", "In equity, separately from Halden's shareholders' equity", [["As a liability", "class", "NCI is equity."], ["Between liabilities and equity", "class", "Not mezzanine."], ["Eliminated", "class", "It stays, shown separately."]]],
      ["If Ridgeway elects pushdown accounting and records goodwill on its own books, what happens to consolidated goodwill?", "No change: the subsidiary's goodwill is part of what's consolidated once", [["It increases by Ridgeway's goodwill", "allocate", "No double count."], ["It's eliminated entirely", "allocate", "Goodwill stays in consolidation."], ["Halden records a gain", "account", "No."]]],
      ["Ridgeway applies pushdown accounting after a bargain purchase. How does Ridgeway record the bargain element?", "As additional paid-in capital, not a gain", [["As a gain in its income", "account", "The acquirer recognizes the gain; the sub records it in equity."], ["As negative goodwill", "account", "No negative goodwill."], ["It ignores it", "amount", "It's recorded in APIC."]]],
      ["Halden's consolidated net income attributable to Halden (parent uses the equity method) equals", "Halden's own net income", [["Halden's NI + Ridgeway's NI", "allocate", "Sub income is already in Halden's NI through the equity method."], ["Consolidated NI including NCI", "allocate", "That's total consolidated NI; attributable to Halden excludes NCI."], ["Ridgeway's NI", "allocate", "No."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Consolidation eliminates the investment against the subsidiary's equity; NCI is equity shown separately. Pushdown records the acquirer's basis on the sub's books.",
      note: "Consolidated equity = parent's equity + NCI. Sub's CS/RE at acquisition are eliminated.",
    };
  }),

  T("INVST-12", "INVST", "c", "Consolidated balances with fair-value step-ups", [598, 717, 875, 2268, 1373], {
    pa: rg(500, 2000, 50), sa: rg(100, 600, 10), up: rg(10, 100, 5), pl: rg(200, 900, 10), sl: rg(50, 300, 10), ic: rg(0, 80, 10), ask: idx(2),
  }, (v) => {
    const k = 1000;
    const liabs = (v.pl + v.sl - v.ic) * k;
    return {
      text: `Right after Halden acquires 100% of Ridgeway: Halden's plant assets ${$(v.pa * k)} (book), Ridgeway's ${$(v.sa * k)} (book) with fair value ${$((v.sa + v.up) * k)}. Halden's liabilities ${$(v.pl * k)}, Ridgeway's ${$(v.sl * k)}, including a ${$(v.ic * k)} loan from Halden to Ridgeway (Halden carries it as a note receivable among its other assets, not plant). What consolidated ${v.ask ? "total liabilities" : "plant assets"} are reported?`,
      fields: [num(v.ask ? "Consolidated liabilities" : "Consolidated plant assets", v.ask ? liabs : (v.pa + v.sa + v.up) * k, v.ask ? [
        [(v.pl + v.sl) * k, "allocate", "Eliminate the intercompany loan."],
      ] : [
        [(v.pa + v.sa) * k, "carrying", "The subsidiary's assets come in at fair value on acquisition."],
        [(v.pa + v.up) * k + (v.sa + v.up) * k, "carrying", "The parent's own assets stay at book value."],
      ])],
      why: v.ask ? `${$(v.pl * k)} + ${$(v.sl * k)} − ${$(v.ic * k)} intercompany = ${$(liabs)}.` : `Parent at book ${$(v.pa * k)} + sub at FV ${$((v.sa + v.up) * k)} = ${$((v.pa + v.sa + v.up) * k)}.`,
      note: "Acquisition: parent at book + sub at FV. Eliminate intercompany balances.",
    };
  }, (v) => v.ask === 0 || v.ic > 0),

  T("INVST-13", "INVST", "c", "Eliminating unrealized intercompany profit in inventory", [545, 782, 337, 1071, 1019, 739, 1847, 2044, 392, 344, 1742], {
    sales: rg(100, 600, 10), mk: [0.2, 0.25, 0.4, 0.5], left: [0.2, 0.25, 0.4, 0.5], ask: idx(2),
  }, (v) => {
    const k = 1000;
    const S = v.sales * k;
    const profit = r0(S * v.mk / (1 + v.mk));
    const unreal = r0(profit * v.left);
    return {
      text: `Halden sold goods to its subsidiary Ridgeway for ${$(S)} at a ${pct(v.mk)} markup on cost. At year-end Ridgeway still holds ${pct(v.left)} of them; the rest were sold to outside customers. ${v.ask ? "By how much must consolidated inventory be reduced?" : "What intercompany sales are eliminated from consolidated revenue?"}`,
      fields: [num(v.ask ? "Reduction in inventory" : "Sales eliminated", v.ask ? unreal : S, v.ask ? [
        [r0(S * v.mk * v.left), "allocate", "Markup on cost: profit = sales × markup ÷ (1 + markup)."],
        [profit, "allocate", "Only the profit in goods still on hand is unrealized."],
        [r0(S * v.left), "raw", "Eliminate the profit in ending inventory, not the whole sale."],
      ] : [
        [r0(S * v.left), "allocate", "All intercompany sales are eliminated, whether or not resold."],
        [profit, "raw", "Eliminate the full intercompany sale (and the matching COGS)."],
      ])],
      why: v.ask ? `Gross profit ${$(S)} × ${v.mk}/${1 + v.mk} = ${$(profit)}; ${pct(v.left)} still held → ${$(unreal)}.` : `Eliminate all ${$(S)} of intercompany sales (Dr Sales, Cr COGS), then the unrealized profit in inventory.`,
      note: "Intercompany inventory: eliminate 100% of the sale; remove profit only from goods still on hand (markup on cost → profit = sales × m/(1+m)).",
    };
  }, (v) => (v.sales * 1000 * v.mk / (1 + v.mk)) % 1 === 0),

  T("INVST-14", "INVST", "c", "Intercompany equipment sale: depreciation fix", [242, 1589, 442], { gain: rg(10, 120, 5), life: [4, 5, 8, 10] }, (v) => {
    const k = 1000;
    const ans = r0(v.gain * k / v.life);
    return {
      text: `On Jan 1, Halden sold equipment to its subsidiary at a ${$(v.gain * k)} gain; the subsidiary depreciates it over ${v.life} remaining years. In the Year 1 consolidation, how much depreciation expense must be eliminated?`,
      fields: [num("Excess depreciation", ans, [[v.gain * k, "allocate", "The gain itself is eliminated separately; the yearly fix is gain ÷ remaining life."]])],
      why: `Depreciation is too high by ${$(v.gain * k)} ÷ ${v.life} = ${$(ans)} each year: Dr Accumulated depreciation, Cr Depreciation expense.`,
      note: "Intercompany PP&E: eliminate gain (Year 1: Dr Gain; later: Dr RE/NCI), restore original cost & AD, remove excess depreciation each year.",
    };
  }),

  T("INVST-15", "INVST", "c", "Intercompany bonds: constructive retirement", [1116, 1711, 593], { face: rg(200, 1000, 50), cvp: rg(-40, 40, 5), px: [96, 98, 102, 104, 106] }, (v) => {
    const k = 1000;
    const cv = (v.face + v.cvp) * k;
    const paid = v.face * k * v.px / 100;
    const gl = cv - paid;
    return {
      text: `Halden's bonds (face ${$(v.face * k)}, carrying amount ${$(cv)}) are bought on the market by its subsidiary for ${$(paid)}. In consolidation, what gain (loss) on constructive retirement is reported? (loss negative)`,
      fields: [num("Gain (loss)", gl, [[-gl, "flip", "Retiring debt for less than its carrying amount is a gain."], [v.face * k - paid, "carrying", "Compare the price with Halden's carrying amount."]])],
      why: `From the group's view, the bonds are retired: carrying ${$(cv)} − price ${$(paid)} = ${$(gl)}.`,
      note: "Affiliate buys parent's bonds → constructive retirement: gain/loss = issuer's CV − price paid (attributed to the issuer).",
    };
  }, (v) => v.cvp * 1000 + v.face * 1000 !== v.face * 10 * v.px),

  T("INVST-16", "INVST", "c", "Net income attributable to Halden and to NCI", [528, 240, 1729], { p: [0.6, 0.7, 0.8, 0.9], ni: rg(20, 200, 5), amort: rg(0, 20, 2) }, (v) => {
    const k = 1000;
    const adj = (v.ni - v.amort) * k;
    const nci = r0(adj * (1 - v.p));
    const parent = r0(adj * v.p);
    return {
      text: `Halden owns ${pct(v.p)} of Style Co. Style's reported net income is ${$(v.ni * k)}; consolidation adds ${$(v.amort * k)} of depreciation on fair-value step-ups. How much of Style's (adjusted) income is attributed to Halden?`,
      fields: [num("Attributable to Halden", parent, [[r0(v.ni * k * v.p), "allocate", "Subtract the step-up depreciation first."], [nci, "allocate", "That's the NCI share."], [adj, "allocate", "Only Halden's ownership share."]])],
      why: `Adjusted ${$(adj)} × ${pct(v.p)} = ${$(parent)}; NCI gets ${$(nci)}.`,
      note: "Sub's income in consolidation = reported NI − step-up amortization; split by ownership between parent and NCI.",
    };
  }),

  T("INVST-17", "INVST", "x", "Eliminations and consolidated cash flows", [827, 1575, 1599, 1648, 1699, 205, 1262, 1958, 2219], { i: idx(5) }, (v) => {
    const q = at([
      ["Halden advanced $50,000 to its subsidiary. What appears in the consolidated balance sheet?", "Nothing: intercompany receivables and payables are eliminated", [["A $50,000 receivable", "allocate", "Eliminated."], ["A $50,000 payable", "allocate", "Eliminated."], ["Both, gross", "allocate", "Eliminated."]]],
      ["Interest accrued on an intercompany loan ($18,000). Effect of the elimination?", "Current assets and current liabilities both decrease by $18,000", [["No effect", "amount", "Both sides are removed."], ["Assets decrease only", "allocate", "The payable is removed too."], ["Income decreases $18,000", "amount", "Interest revenue and expense both drop: no NI effect."]]],
      ["Does Ridgeway's payable to Halden appear in Ridgeway's own statements? In the consolidated ones?", "Ridgeway's own statements: yes. Consolidated: no", [["Yes and yes", "allocate", "Eliminated in consolidation."], ["No and no", "allocate", "It's real on Ridgeway's own books."], ["No and yes", "flip", "Reversed."]]],
      ["Halden owns 75% of Ridgeway, which pays $8,000 of dividends; Halden itself pays $15,000. What dividends paid appear in the consolidated cash flow statement?", "$17,000: Halden's $15,000 plus the NCI's $2,000", [["$23,000", "allocate", "Dividends to the parent are intercompany."], ["$15,000", "allocate", "Dividends to NCI leave the group."], ["$21,000", "allocate", "Only the NCI share of the sub's dividends."]]],
      ["Consolidated cash flow statement: which is true? I. It starts from consolidated NI including the NCI share. II. All of the sub's dividends are financing outflows.", "I only", [["II only", "allocate", "Only dividends to NCI leave the group."], ["Both", "allocate", "II is false."], ["Neither", "allocate", "I is true."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Consolidated statements show the group as one entity: everything between group members is eliminated; only transactions with outsiders (including NCI) remain.",
      note: "Eliminate all intercompany balances/transactions. Consolidated CF: NI incl. NCI; dividends paid = parent's + NCI's share of sub's.",
    };
  }),

  T("INVST-18", "INVST", "c", "Noncontrolling interest after a subsidiary share issue", [1729], { eq: rg(300, 1200, 50), own: rg(10, 20, 1), tot: [25, 30, 40] }, (v) => {
    const k = 1000;
    const nciPct = 1 - v.own / v.tot;
    const ans = r0(v.eq * k * nciPct);
    return {
      text: `Ridgeway has ${v.tot}k shares outstanding after a new issue to outsiders; Halden owns ${v.own}k of them. Ridgeway's equity (at the consolidated basis) is ${$(v.eq * k)}. What noncontrolling interest is reported?`,
      fields: [num("NCI", ans, [[r0(v.eq * k * v.own / v.tot), "flip", "That's Halden's share."]])],
      why: `NCI share = 1 − ${v.own}/${v.tot} = ${pct(nciPct)} × ${$(v.eq * k)} = ${$(ans)}.`,
      note: "NCI = sub's equity (consolidated basis) × outside ownership %.",
    };
  }, (v) => v.own / v.tot > 0.5),
];
