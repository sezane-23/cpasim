import { $, T, at, idx, je, num, pct, pick, r0, rg } from "./_kit";

export default [
  T("EQ-01", "EQ", "e", "Issue stock above par", [197, 386, 637, 332], { sh: rg(1, 20, 1), par: [1, 5, 10, 20], px: [12, 15, 25, 30, 40] }, (v) => {
    const n = v.sh * 1000, cash = n * v.px, cs = n * v.par;
    return {
      text: `Halden issues ${n.toLocaleString()} shares of $${v.par}-par common stock for $${v.px} a share in cash. Record the issue.`,
      key: je(["Cash", cash, 0], ["Common stock", 0, cs], ["Additional paid-in capital", 0, cash - cs]),
      traps: [{ v: cash, kind: "allocate", msg: "Common stock holds par only; the rest goes to APIC." }],
      why: `Cash ${$(cash)}; common stock at par ${n.toLocaleString()} × $${v.par} = ${$(cs)}; APIC ${$(cash - cs)}.`,
      note: "Stock issue: Cr Common stock (par/stated), Cr APIC (excess).",
    };
  }, (v) => v.px > v.par),

  T("EQ-02", "EQ", "c", "Stock issued for services or non-cash assets", [347, 332, 637], {
    sh: rg(1, 10, 1), par: [1, 5, 10], fv: [12, 20, 30, 40, 140], svc: rg(10, 400, 5), traded: idx(2),
  }, (v) => {
    const n = v.sh * 1000;
    const val = v.traded ? n * v.fv : v.svc * 1000;
    const ans = val - n * v.par;
    return {
      text: `Halden issues ${n.toLocaleString()} shares of $${v.par}-par stock to its law firm for legal work. ${v.traded ? `The shares trade actively at $${v.fv}; the firm's invoice would have been ${$(v.svc * 1000)}.` : `The shares aren't traded; the services are reliably worth ${$(v.svc * 1000)}.`} By how much does additional paid-in capital increase?`,
      fields: [num("Increase in APIC", ans, [
        [v.traded ? v.svc * 1000 - n * v.par : n * v.fv - n * v.par, "account", v.traded ? "Use the more clearly determinable value: the quoted stock price." : "The stock has no reliable price; use the value of the services."],
        [val, "allocate", "APIC is the excess over par."],
      ])],
      why: `Value ${$(val)} − par ${$(n * v.par)} = ${$(ans)}.`,
      note: "Non-cash issue: record at the more clearly determinable FV (stock or what's received).",
    };
  }, (v) => (v.traded ? v.sh * 1000 * v.fv : v.svc * 1000) > v.sh * 1000 * v.par),

  T("EQ-03", "EQ", "c", "Lump-sum issue of two classes of stock", [820], { cs: rg(1, 5, 1), csfv: rg(10, 40, 1), ps: rg(1, 5, 1), psfv: rg(20, 60, 1), tot: rg(50, 150, 5) }, (v) => {
    const k = 1000;
    const a = v.cs * k * v.csfv, b = v.ps * k * v.psfv;
    const ans = r0(v.tot * k * b / (a + b));
    return {
      text: `Halden sells ${(v.cs * k).toLocaleString()} common shares and ${(v.ps * k).toLocaleString()} convertible preferred shares as a unit for ${$(v.tot * k)}. Separately, the common trades at $${v.csfv} and the preferred at $${v.psfv}. How much of the proceeds goes to the preferred stock?`,
      fields: [num("Allocated to preferred", ans, [[b, "raw", "Allocate the actual proceeds by relative fair values."], [r0(v.tot * k / 2), "allocate", "Split by relative fair values, not evenly."]])],
      why: `FVs: common ${$(a)}, preferred ${$(b)}. ${$(v.tot * k)} × ${$(b)}/${$(a + b)} = ${$(ans)}.`,
      note: "Basket issue of securities: allocate proceeds by relative fair value (or incremental method if only one FV is known).",
    };
  }),

  T("EQ-04", "EQ", "c", "Treasury stock under the cost method", [358, 778, 436, 757, 1730, 338, 301], {
    sh: rg(1, 20, 1), cost: rg(20, 60, 1), re1: rg(1, 15, 1), sell1: [-6, -4, -3, 2, 4, 5, 8], apict: rg(0, 20, 2), ask: idx(2),
  }, (v) => {
    const n = v.sh * 1000;
    const diff = v.sell1 * n;
    const apicUse = diff < 0 ? Math.min(-diff, v.apict * 1000) : 0;
    const reHit = diff < 0 ? -diff - apicUse : 0;
    return {
      text: `Halden bought back ${n.toLocaleString()} of its shares at $${v.cost} (cost method). It now reissues all of them at $${v.cost + v.sell1}. APIC–treasury stock has a balance of ${$(v.apict * 1000)} from earlier transactions. ${v.ask ? "By how much does retained earnings decrease?" : "What amount is credited (positive) or debited (negative) to APIC–treasury stock?"}`,
      fields: [num(v.ask ? "Decrease in retained earnings" : "Change in APIC–treasury stock", v.ask ? reHit : diff > 0 ? diff : -apicUse, [
        [v.ask ? -diff : diff, v.ask ? "allocate" : "flip", v.ask ? "Use APIC–treasury stock first; only the excess hits retained earnings." : "Check the direction: above cost credits APIC–TS; below cost debits it."],
        [v.ask ? 0 : 0, "account", "Treasury stock 'gains' and 'losses' never go to income."],
      ])],
      why: diff >= 0 ? `Reissued above cost: Cr Treasury stock ${$(n * v.cost)}, Cr APIC–TS ${$(diff)}. Nothing in income or RE.` : `Below cost by ${$(-diff)}: debit APIC–TS ${$(apicUse)} first, then RE ${$(reHit)}.`,
      note: "Cost method reissue: above cost → Cr APIC–TS. Below cost → Dr APIC–TS, then RE. Never income.",
    };
  }, (v) => v.cost + v.sell1 > 0 && (v.ask === 0 || v.sell1 < 0)),

  T("EQ-05", "EQ", "x", "Treasury stock concepts", [1059, 1326, 741, 769, 788, 1943, 1718, 524, 2305, 688], { i: idx(6) }, (v) => {
    const q = at([
      ["Which statement about the cost vs par (legal) methods for treasury stock is true?", "APIC–treasury stock is used only under the cost method", [["Gains go to the income statement under the par method", "account", "Neither method puts TS gains in income."], ["Losses go to income under the cost method", "account", "Never in income."], ["The par method uses APIC–treasury stock for all gains", "account", "That account is a cost-method account."]]],
      ["Halden buys back 10% of its common stock. What's the effect?", "Total equity falls, so the debt-to-total-capital ratio rises", [["Total equity is unchanged", "amount", "Cash goes out and equity falls."], ["The shares are permanently retired", "account", "Treasury shares are issued but not outstanding; they can be reissued."], ["Treasury shareholders keep voting rights", "account", "Treasury shares have no votes or dividends."]]],
      ["A shareholder donates shares back to Halden. Which statement is FALSE?", "Total stockholders' equity decreases", [["The donated shares are recorded at fair value", "account", "True under the fair value approach."], ["Book value per share rises", "account", "Fewer shares outstanding, same equity."], ["Shares outstanding decline", "account", "True."]]],
      ["Halden's subsidiary buys shares of Halden on the market. In the consolidated statements, these are", "Treasury stock, with no gain or loss", [["An investment carried at fair value", "account", "You can't invest in yourself in consolidation."], ["A gain when the price rises", "account", "No gains on own shares."], ["Eliminated with no effect on equity", "amount", "They reduce consolidated equity as treasury stock."]]],
      ["Which item is NOT part of comprehensive income?", "An excess received on reissuing treasury stock", [["Foreign currency translation adjustment", "class", "That's OCI."], ["Unrealized loss on AFS debt", "class", "That's OCI."], ["Net income", "class", "Comprehensive income includes NI."]]],
      ["Which transaction does NOT decrease Halden's stockholders' equity?", "Reissuing treasury stock below its cost", [["Declaring a cash dividend", "account", "Dividends reduce RE."], ["A loss on disposal of a discontinued segment", "account", "Losses reduce RE."], ["A foreign currency translation loss", "account", "It reduces AOCI."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Treasury stock is contra-equity: buying it lowers equity; reissuing (at any price) raises it. Differences go to APIC–TS or RE, never income.",
      note: "TS: contra-equity, no income effects, no votes/dividends. Reissue always increases equity (cash comes in).",
    };
  }),

  T("EQ-06", "EQ", "c", "Retained earnings roll-forward", [338, 852, 1249, 2349, 1891, 1736, 318, 791], {
    beg: rg(200, 900, 10), ni: rg(-50, 300, 10), cdiv: rg(10, 100, 5), sdivPct: [0, 0.05, 0.1, 0.25], sh: rg(10, 50, 5), par: [1, 5, 10], fv: [12, 20, 30], ts: rg(0, 20, 5),
  }, (v) => {
    const k = 1000;
    const shares = v.sh * k;
    const small = v.sdivPct > 0 && v.sdivPct <= 0.2;
    const sd = v.sdivPct ? r0(shares * v.sdivPct * (small ? v.fv : v.par)) : 0;
    const ans = (v.beg + v.ni - v.cdiv) * k - sd;
    return {
      text: `Halden's retained earnings were ${$(v.beg * k)} at Jan 1. Net income for the year was ${$(v.ni * k)}; cash dividends declared ${$(v.cdiv * k)}.${v.sdivPct ? ` It also declared a ${pct(v.sdivPct)} stock dividend on ${shares.toLocaleString()} outstanding $${v.par}-par shares when the market price was $${v.fv}.` : ""}${v.ts ? ` Treasury stock was reissued for ${$(v.ts * k)} more than cost.` : ""} What is retained earnings at Dec 31?`,
      fields: [num("Retained earnings", ans, [
        ...(v.ts ? [[ans + v.ts * k, "account", "Treasury stock 'gains' go to APIC–treasury stock, never retained earnings."] as [number, "account", string]] : []),
        ...(v.sdivPct ? [[(v.beg + v.ni - v.cdiv) * k - r0(shares * v.sdivPct * (small ? v.par : v.fv)), "allocate", small ? "A small stock dividend (≤ 20–25%) is moved out of RE at fair value." : "A large stock dividend is recorded at par."] as [number, "allocate", string]] : []),
        [(v.beg + v.ni) * k - sd, "raw", "Declared dividends reduce retained earnings."],
      ])],
      why: `${$(v.beg * k)} + ${$(v.ni * k)} − ${$(v.cdiv * k)}${sd ? ` − stock dividend ${$(sd)}` : ""} = ${$(ans)}.`,
      note: "RE = beginning + NI − dividends declared (cash, property at FV, stock: small at FV, large at par). TS gains/OCI never touch RE.",
    };
  }),

  T("EQ-07", "EQ", "x", "Stock dividends, splits and rights", [246, 548, 1228, 2137, 642, 797, 1769, 375, 272, 1887], { i: idx(5) }, (v) => {
    const q = at([
      ["Halden declares a 5% stock dividend. Effect on assets, total equity and retained earnings?", "Assets no effect; total equity no effect; retained earnings decrease", [["Assets decrease; equity decreases; RE decreases", "account", "No cash leaves: assets and total equity don't change."], ["No effect on any of them", "amount", "RE decreases (moved to paid-in capital)."], ["Equity increases; RE decreases", "amount", "It's a reshuffle inside equity."]]],
      ["Halden declares a 30% stock dividend. How is it recorded?", "At par: debit retained earnings, credit common stock for par value", [["At fair value, with the excess to APIC", "allocate", "Large stock dividends (over 20–25%) are recorded at par."], ["No entry, like a split", "account", "A stock dividend is recorded; a split isn't."], ["As a liability until issued", "account", "Stock dividends distributable is equity, not a liability."]]],
      ["Which of these is NOT a distribution of Halden's assets or capital?", "A stock split", [["A cash dividend", "account", "Distributes cash."], ["A property dividend", "account", "Distributes assets."], ["A liquidating dividend", "account", "Returns capital."]]],
      ["Halden issues stock rights to shareholders, and some are exercised later. When is retained earnings affected?", "Never: neither at issue nor on exercise", [["At issue", "account", "Issuing rights requires only a memo entry."], ["On exercise", "account", "Exercise increases CS and APIC, not RE."], ["Both", "account", "RE isn't touched."]]],
      ["Halden's $10-par stock splits 5-for-1. What is the new par value?", "$2", [["$50", "flip", "A split divides par."], ["$10", "amount", "Par changes in a split."], ["No par", "account", "Par is divided by the split ratio."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Stock dividends move RE into paid-in capital (small at FV, large at par); total equity unchanged. Splits change par and share count only. Rights: memo entry.",
      note: "Small (≤20–25%) stock dividend: FV. Large: par. Split: no entry, par ÷ ratio.",
    };
  }),

  T("EQ-08", "EQ", "c", "Property dividend", [514, 596, 1969, 561, 2346], { sh: rg(1, 10, 1), bv: rg(5, 50, 1), fv: rg(10, 80, 1), ask: idx(2) }, (v) => {
    const n = v.sh * 1000;
    const gain = (v.fv - v.bv) * n;
    return {
      text: `Halden declares a property dividend: ${n.toLocaleString()} shares it holds in another company, carried at $${v.bv} each, fair value $${v.fv} on the declaration date. ${v.ask ? "What's the NET decrease in Halden's retained earnings?" : "What gain does Halden recognize?"}`,
      fields: [num(v.ask ? "Net decrease in RE" : "Gain", v.ask ? v.bv * n : gain, v.ask ? [
        [v.fv * n, "allocate", "Two steps: the remeasurement gain increases RE (through income), then the dividend at FV decreases it."],
      ] : [
        [0, "timing", "Remeasure the property to fair value at declaration: gain."],
        [v.fv * n, "raw", "The gain is FV minus carrying amount."],
      ])],
      why: `Remeasure: gain ${$(gain)}. Dividend recorded at FV ${$(v.fv * n)}. Net RE change: −${$(v.bv * n)}.`,
      note: "Property dividend: remeasure to FV at declaration (gain/loss in income), then Dr RE / Cr Dividends payable at FV.",
    };
  }, (v) => v.fv > v.bv),

  T("EQ-09", "EQ", "c", "Dividends to cumulative and participating preferred", [212, 1025], {
    pp: rg(50, 300, 10), pr: [0.05, 0.06, 0.08, 0.09], cp: rg(100, 600, 20), arr: [0, 1, 2], div: rg(20, 120, 2), part: idx(2),
  }, (v) => {
    const k = 1000;
    const P = v.pp * k, C = v.cp * k, D = v.div * k;
    const annual = P * v.pr;
    const prefBase = Math.min(D, annual * (v.arr + 1));
    let pref = prefBase;
    if (v.part && D > prefBase) {
      const commonMatch = Math.min(D - prefBase, C * v.pr);
      const rest = D - prefBase - commonMatch;
      if (rest > 0) pref += r0(rest * P / (P + C));
    }
    return {
      text: `Halden has ${$(P)} of ${pct(v.pr)} cumulative${v.part ? ", fully participating" : ", nonparticipating"} preferred stock and ${$(C)} of common stock (par values). Preferred dividends are ${v.arr ? `${v.arr} year${v.arr > 1 ? "s" : ""} in arrears` : "current"}. Halden declares ${$(D)} of dividends this year. How much goes to preferred shareholders?`,
      fields: [num("Preferred dividends", r0(pref), [
        [Math.min(D, annual), "carrying", "Cumulative: arrears are paid before this year's preferred dividend and before common."],
        ...(v.part ? [[prefBase, "allocate", "Participating preferred shares in the excess after common gets a matching rate."] as [number, "allocate", string]] : []),
        [r0(D * P / (P + C)), "allocate", "Preferred gets its stated claims first; it's not a simple pro rata split."],
      ])],
      why: `Preferred first: arrears ${$(annual * v.arr)} + current ${$(annual)}${v.part ? "; common then gets the same rate on its par; the remainder is shared in proportion to par" : ""}. Preferred total ${$(r0(pref))}.`,
      note: "Cumulative: arrears + current to preferred first. Participating: after common gets the same %, the rest is shared by par.",
    };
  }, (v) => v.div * 1000 > v.pp * 1000 * v.pr),

  T("EQ-10", "EQ", "c", "Shares issued and outstanding", [195, 339, 1348, 1390, 1322], {
    iss: rg(100, 300, 5), newSh: rg(5, 40, 5), split: [2, 3], sd: [0, 0.1], after: rg(1, 10, 1), ask: idx(2),
  }, (v) => {
    const k = 1000;
    const pre = v.iss * k * (1 + v.sd) + v.newSh * k;
    const issued = pre * v.split;
    const out = issued - v.after * k;
    return {
      text: `Halden started the year with ${(v.iss * k).toLocaleString()} shares issued and outstanding. In order:${v.sd ? ` a ${pct(v.sd)} stock dividend;` : ""} ${(v.newSh * k).toLocaleString()} new shares sold for cash; a ${v.split}-for-1 stock split; then ${(v.after * k).toLocaleString()} shares bought back and held in treasury. How many shares are ${v.ask ? "issued" : "outstanding"} at year-end?`,
      fields: [num(v.ask ? "Shares issued" : "Shares outstanding", v.ask ? issued : out, v.ask ? [
        [out, "account", "Treasury shares are still issued; they just aren't outstanding."],
        [pre, "timing", "Apply the split."],
      ] : [
        [issued, "account", "Treasury shares aren't outstanding."],
        [pre - v.after * k, "timing", "Apply the split before subtracting the post-split buyback."],
        [(v.iss * k + v.newSh * k) * v.split - v.after * k, "allocate", "Include the stock dividend shares."],
      ])],
      why: `${v.sd ? `${(v.iss * k).toLocaleString()} × ${1 + v.sd} + ` : `${(v.iss * k).toLocaleString()} + `}${(v.newSh * k).toLocaleString()} = ${pre.toLocaleString()}; × ${v.split} = ${issued.toLocaleString()} issued; − ${(v.after * k).toLocaleString()} treasury = ${out.toLocaleString()} outstanding.`,
      note: "Issued = all shares issued (incl. treasury). Outstanding = issued − treasury. Splits and stock dividends multiply the shares at that date.",
    };
  }, (v) => (v.iss * 1000 * v.sd) % 1 === 0),

  T("EQ-11", "EQ", "x", "What goes in the equity section", [444, 1863, 1194, 2059, 854, 256, 789], { i: idx(5) }, (v) => {
    const q = at([
      ["Halden's accumulated other comprehensive income has a debit balance at year-end. Where is it reported?", "In the balance sheet as a reduction of equity", [["As an expense", "class", "AOCI is equity, not income."], ["As an asset", "class", "A debit AOCI is negative equity."], ["Net of tax after discontinued operations", "class", "Not on the income statement."]]],
      ["Halden issues common shares that it must buy back for cash on a fixed date. How are they reported?", "As a liability (mandatorily redeemable)", [["As common equity", "class", "Mandatory redemption makes it a liability."], ["As mezzanine equity, always", "class", "Mandatorily redeemable instruments are liabilities."], ["As treasury stock", "class", "They haven't been bought back yet."]]],
      ["Halden must settle an obligation by issuing shares worth exactly $500,000 on the settlement date. How is it reported?", "As a liability", [["As equity", "class", "A fixed dollar value settled in a variable number of shares is a liability."], ["Disclosed only", "class", "It's recognized."], ["As a contingent equity instrument", "class", "It's a liability."]]],
      ["Halden has preferred dividends in arrears and a treasury stock loss. What retained earnings appropriation is required?", "None", [["An appropriation equal to the arrears", "amount", "Appropriations are voluntary (unless a contract requires one); arrears are disclosed."], ["An appropriation for the TS loss", "amount", "No appropriation is required."], ["Both", "amount", "Neither."]]],
      ["Halden's board appropriates retained earnings for a probable lawsuit. Counsel says the loss is probable and estimable. What else is needed?", "Accrue the loss and liability: the appropriation doesn't replace the accrual", [["Nothing: the appropriation covers it", "account", "Appropriations restrict dividends; they don't record losses."], ["Charge the loss to the appropriation", "account", "Losses go through income."], ["Disclose only", "timing", "Probable and estimable → accrue."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Equity holds what owners have claim to; obligations to deliver cash or a fixed dollar amount of shares are liabilities. Appropriations only restrict dividends.",
      note: "Mandatorily redeemable or fixed-$-in-shares → liability. RE appropriation: no expense, no liability, just a restriction.",
    };
  }),

  T("EQ-12", "EQ", "c", "Stock subscriptions and defaults", [458, 604], { sh: rg(1, 10, 1), par: [1, 2], px: [20, 30, 35], pd: [0.05, 0.1, 0.2] }, (v) => {
    const n = v.sh * 1000;
    const apic = (v.px - v.par) * n;
    return {
      text: `Halden accepts subscriptions for ${n.toLocaleString()} shares of $${v.par}-par stock at $${v.px}, collecting ${pct(v.pd)} down. When does APIC increase, and by how much?`,
      fields: [num("APIC increase when the subscription is recorded", apic, [[r0(apic * v.pd), "timing", "APIC is credited in full when the subscription is accepted, not as cash comes in."], [v.px * n, "allocate", "Par goes to common stock subscribed."]])],
      why: `Dr Subscriptions receivable ${$(v.px * n * (1 - v.pd))}, Dr Cash ${$(v.px * n * v.pd)} / Cr Common stock subscribed ${$(v.par * n)}, Cr APIC ${$(apic)}.`,
      note: "Subscriptions: APIC at subscription date; CS subscribed at par until fully paid; receivable usually contra-equity.",
    };
  }),

  T("EQ-13", "EQ", "c", "Debt-to-equity covenant headroom", [367, 813], { eq: rg(500, 2000, 50), cap: [0.5, 0.6, 0.75, 1], debt: rg(100, 800, 10), issue: rg(0, 400, 50) }, (v) => {
    const k = 1000;
    const E = (v.eq + v.issue) * k;
    const ans = r0(E * v.cap - v.debt * k);
    return {
      text: `Halden's loan covenant caps debt-to-equity at ${v.cap.toFixed(2)}. Equity is ${$(v.eq * k)} and debt is ${$(v.debt * k)}.${v.issue ? ` Halden first issues ${$(v.issue * k)} of new stock.` : ""} How much more can Halden borrow?`,
      fields: [num("Additional borrowing capacity", ans, [[r0(v.eq * k * v.cap - v.debt * k), "carrying", "Use equity after the stock issue."], [r0(E * v.cap), "raw", "Subtract existing debt."]])],
      why: `Max debt = ${$(E)} × ${v.cap} = ${$(E * v.cap)} − ${$(v.debt * k)} = ${$(ans)}.`,
      note: "Covenant headroom = equity × max D/E − current debt.",
    };
  }, (v) => (v.eq + v.issue) * v.cap > v.debt && v.issue > 0),

  T("EQ-14", "EQ", "x", "Equity statement errors", [318, 791, 1736, 1891, 2349, 375, 740, 1954], { i: idx(4) }, (v) => {
    const q = at([
      ["In Halden's draft statement of changes in equity, a pension remeasurement loss was put in the retained earnings column. What's wrong?", "It belongs in the AOCI column", [["Nothing: pension losses hit RE", "class", "Pension remeasurements are OCI."], ["It belongs in net income", "class", "Not yet: it sits in OCI first."], ["It belongs in common stock", "class", "No."]]],
      ["Halden's draft shows cash dividends in the AOCI column. Correct placement?", "Retained earnings", [["Additional paid-in capital", "class", "Dividends are distributions of earnings."], ["AOCI is fine", "class", "Dividends aren't OCI."], ["Net income", "class", "Dividends aren't expenses."]]],
      ["Halden's draft records a treasury stock purchase as an increase to total equity. Fix?", "It should reduce total equity", [["No change to total equity", "amount", "Cash goes out: equity decreases."], ["It should increase retained earnings", "class", "TS is contra-equity."], ["It should be shown in OCI", "class", "No."]]],
      ["A 10% stock dividend in Halden's draft reduced retained earnings at par. Fair value was higher. Fix?", "Reduce retained earnings by fair value, with the excess over par to APIC", [["Reduce APIC instead of RE", "class", "RE is reduced."], ["It's correct at par", "allocate", "Small stock dividends use fair value."], ["Record it in AOCI", "class", "No."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Columns: net income and dividends → RE; OCI items → AOCI; stock issues → CS/APIC; treasury stock → contra-equity. Stock dividends move RE to paid-in capital.",
      note: "SE statement: NI & dividends → RE; OCI → AOCI; issuances → CS/APIC; TS reduces total.",
    };
  }),

  T("EQ-15", "DEBT", "c", "Warranty expense and liability", [521, 1657, 1681, 314], {
    sales: rg(100, 3000, 50), r: [0.02, 0.03, 0.04, 0.06], spent: rg(5, 60, 1), beg: rg(0, 40, 2), ask: idx(2),
  }, (v) => {
    const k = 1000;
    const exp = r0(v.sales * k * v.r);
    const liab = v.beg * k + exp - v.spent * k;
    return {
      text: `Halden sells products with a two-year assurance warranty and estimates warranty costs at ${pct(v.r)} of sales. This year's sales were ${$(v.sales * k)}; actual warranty costs paid were ${$(v.spent * k)}. The warranty liability started the year at ${$(v.beg * k)}. What is warranty ${v.ask ? "liability at year-end" : "expense for the year"}?`,
      fields: [num(v.ask ? "Warranty liability" : "Warranty expense", v.ask ? liab : exp, v.ask ? [
        [exp - v.spent * k, "carrying", "Start from the beginning liability."],
        [exp, "raw", "Subtract costs paid."],
      ] : [
        [v.spent * k, "timing", "Expense the estimate in the year of sale (accrual), not the costs paid."],
      ])],
      why: `Expense ${pct(v.r)} × ${$(v.sales * k)} = ${$(exp)}. Liability ${$(v.beg * k)} + ${$(exp)} − ${$(v.spent * k)} = ${$(liab)}.`,
      note: "Assurance warranty: expense = estimate on this year's sales; liability = beginning + expense − costs paid. Estimate revisions → prospective (current & future).",
    };
  }, (v) => v.beg * 1000 + v.sales * 1000 * v.r > v.spent * 1000),
];
