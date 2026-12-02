import { $, MONTHS, T, at, idx, num, pct, pick, r0, r2, rg } from "./_kit";

export default [
  T("EPS-01", "EQ", "c", "Weighted-average shares for basic EPS", [467, 1068, 1795, 1286, 278, 418, 520, 621, 941, 1046, 1321, 1855], {
    beg: rg(50, 500, 10), iss: rg(5, 100, 5), im: [2, 3, 4, 5, 7, 9], buy: rg(0, 30, 2), bm: [6, 8, 10, 11], sd: [0, 0.1, 0.2], sdm: [4, 6, 8],
  }, (v) => {
    const k = 1000;
    const f = (m: number) => (12 - m) / 12; // fraction of year outstanding when issued at start of month index m (0=Jan)
    // stock dividend is retroactive for shares outstanding before it
    const before = (m: number) => (v.sd && m < v.sdm ? 1 + v.sd : 1);
    const w = v.beg * k * (1 + v.sd) + v.iss * k * f(v.im) * before(v.im) - v.buy * k * f(v.bm) * before(v.bm);
    const ans = r0(w);
    return {
      text: `Halden had ${(v.beg * k).toLocaleString()} common shares outstanding on Jan 1. It issued ${(v.iss * k).toLocaleString()} shares on ${MONTHS[v.im]} 1${v.buy ? ` and bought back ${(v.buy * k).toLocaleString()} shares on ${MONTHS[v.bm]} 1` : ""}.${v.sd ? ` A ${pct(v.sd)} stock dividend was distributed on ${MONTHS[v.sdm]} 1.` : ""} What is the weighted-average number of shares for basic EPS?`,
      fields: [num("Weighted-average shares", ans, [
        [r0(v.beg * k + v.iss * k * f(v.im) - v.buy * k * f(v.bm)), "timing", "Stock dividends and splits are applied retroactively, as if they'd happened at the start of the year (for shares outstanding before them)."],
        [r0((v.beg + v.iss - v.buy) * k * (1 + v.sd)), "timing", "Weight new issues and buybacks by the months they were outstanding."],
        [r0(v.beg * k * (1 + v.sd) + v.iss * k * (12 - v.im - 1) / 12 * before(v.im) - v.buy * k * (12 - v.bm - 1) / 12 * before(v.bm)), "timing", `Count months from the 1st of the month: ${MONTHS[v.im]} 1 to Dec 31 is ${12 - v.im} months.`],
      ])],
      why: `Beginning ${(v.beg * k).toLocaleString()}${v.sd ? ` × ${1 + v.sd}` : ""} + new shares × ${12 - v.im}/12${v.sd && v.im < v.sdm ? ` × ${1 + v.sd}` : ""}${v.buy ? ` − buyback × ${12 - v.bm}/12${v.sd && v.bm < v.sdm ? ` × ${1 + v.sd}` : ""}` : ""} = ${ans.toLocaleString()}.`,
      note: "Weighted shares: time-weight issues/buybacks; stock dividends & splits are retroactive (no time weighting).",
    };
  }, (v) => v.bm > v.im || v.buy === 0),

  T("EPS-02", "EQ", "c", "Basic EPS with preferred stock", [541, 622, 1553], {
    ni: rg(100, 900, 10), pd: rg(10, 80, 5), cum: idx(2), decl: idx(2), sh: rg(50, 400, 10), cd: rg(5, 60, 5),
  }, (v) => {
    const k = 1000;
    const subtract = v.cum || v.decl ? v.pd : 0;
    const eps = r2((v.ni - subtract) * k / (v.sh * k));
    return {
      text: `Halden's net income is ${$(v.ni * k)}. It has ${v.cum ? "cumulative" : "noncumulative"} preferred stock with an annual dividend of ${$(v.pd * k)}, which ${v.decl ? "was" : "was NOT"} declared this year. Common dividends of ${$(v.cd * k)} were paid. Weighted-average common shares: ${(v.sh * k).toLocaleString()}. What is basic EPS? (two decimals)`,
      fields: [num("Basic EPS", eps, [
        [r2((v.ni - subtract - v.cd) * k / (v.sh * k)), "raw", "Common dividends aren't subtracted; EPS is income available to common."],
        [r2(v.ni * k / (v.sh * k)), "raw", v.cum ? "Cumulative preferred dividends are subtracted whether or not declared." : "Declared preferred dividends are subtracted."],
        [r2((v.ni - v.pd) * k / (v.sh * k)), "timing", "Noncumulative preferred dividends are subtracted only if declared."],
      ], 0.006)],
      why: `(${$(v.ni * k)} − ${$(subtract)}) ÷ ${(v.sh * k).toLocaleString()} = $${eps.toFixed(2)}.`,
      note: "Basic EPS numerator = NI − current-year cumulative preferred dividends (declared or not) − noncumulative preferred only if declared. Never subtract common dividends.",
    };
  }),

  T("EPS-03", "EQ", "c", "Diluted EPS with convertible bonds", [449, 843, 489, 996], {
    ni: rg(300, 1500, 10), face: rg(500, 3000, 100), cr: [0.06, 0.07, 0.08], amort: rg(0, 30, 5), conv: rg(20, 100, 5), sh: rg(200, 800, 10), r: [0.21, 0.25],
  }, (v) => {
    const k = 1000;
    const addBack = r0((v.face * k * v.cr + v.amort * k) * (1 - v.r));
    const num_ = v.ni * k + addBack;
    const den = (v.sh + v.conv) * k;
    const diluted = r2(num_ / den);
    return {
      text: `Halden's net income is ${$(v.ni * k)}; weighted common shares ${(v.sh * k).toLocaleString()}. Outstanding all year: ${$(v.face * k)} of ${pct(v.cr)} convertible bonds (issued at a discount; discount amortization this year ${$(v.amort * k)}), convertible into ${(v.conv * k).toLocaleString()} shares. Tax rate ${pct(v.r)}. Assuming the bonds are dilutive, what is the diluted EPS numerator?`,
      fields: [num("Diluted EPS numerator", num_, [
        [v.ni * k + r0(v.face * k * v.cr * (1 - v.r)), "raw", "Add back total interest expense, including discount amortization."],
        [v.ni * k + v.face * k * v.cr + v.amort * k, "raw", "Add back interest net of tax."],
        [v.ni * k, "raw", "If-converted: the interest wouldn't have been paid, so add it back (after tax)."],
      ])],
      why: `${$(v.ni * k)} + (${$(v.face * k * v.cr)} + ${$(v.amort * k)}) × (1 − ${pct(v.r)}) = ${$(num_)}. Diluted EPS = ${$(num_)} ÷ ${den.toLocaleString()} = $${diluted.toFixed(2)}.`,
      note: "If-converted: numerator + after-tax interest expense (incl. amortization); denominator + conversion shares.",
    };
  }),

  T("EPS-04", "EQ", "c", "When a convertible is antidilutive", [489, 996], { face: rg(200, 1000, 50), cr: [0.05, 0.06, 0.08], conv: rg(10, 60, 5), r: [0.21, 0.25, 0.3] }, (v) => {
    const k = 1000;
    const per = r2(v.face * k * v.cr * (1 - v.r) / (v.conv * k));
    return {
      text: `Halden has ${$(v.face * k)} of ${pct(v.cr)} bonds convertible into ${(v.conv * k).toLocaleString()} common shares; tax rate ${pct(v.r)}. Above what basic EPS would these bonds be dilutive (below or at it, antidilutive)? (two decimals)`,
      fields: [num("Break-even EPS", per, [[r2(v.face * k * v.cr / (v.conv * k)), "raw", "Use after-tax interest per share."]], 0.006)],
      why: `After-tax interest ${$(v.face * k * v.cr * (1 - v.r))} ÷ ${(v.conv * k).toLocaleString()} shares = $${per.toFixed(2)} per share. If basic EPS is no higher than that, conversion wouldn't lower EPS.`,
      note: "Dilutive test: incremental EPS of the security (after-tax interest ÷ new shares) vs basic EPS. Higher than basic → antidilutive.",
    };
  }),

  T("EPS-05", "EQ", "x", "EPS rules", [255, 409, 420, 434, 447, 670, 1034], { i: idx(6) }, (v) => {
    const q = at([
      ["How are convertible bonds treated in basic EPS?", "Ignored: they only affect diluted EPS", [["Added to shares if likely to convert", "timing", "Basic EPS uses only shares actually outstanding (plus contingent shares whose conditions are met)."], ["Added to shares always", "timing", "Not in basic."], ["Their interest is added back in basic", "account", "Add-backs happen only in diluted EPS."]]],
      ["Which belong in Halden's BASIC EPS? I. Stock options that are in the money. II. Contingent shares whose conditions have been met.", "II only", [["I only", "account", "Options affect diluted EPS only."], ["Both I and II", "account", "Options are diluted-only."], ["Neither", "account", "Contingent shares with conditions met are included in basic."]]],
      ["Halden's shares trade on an exchange. Where must EPS be presented?", "On the face of the income statement", [["In the notes only", "class", "Public entities show EPS on the face."], ["In the MD&A", "class", "Not enough."], ["Nowhere: it's optional", "class", "Required for public entities."]]],
      ["When are Halden's convertible securities included in diluted EPS?", "Only when they're dilutive", [["Always", "amount", "Antidilutive securities are excluded."], ["Only when converted", "timing", "Diluted EPS assumes conversion."], ["Never", "amount", "Dilutive ones are included."]]],
      ["Halden has discontinued operations this year. Which EPS amounts must be shown?", "EPS for income from continuing operations and for net income (disc ops EPS on the face or in the notes)", [["Net income EPS only", "amount", "Continuing operations EPS is required too."], ["Continuing operations only", "amount", "Net income EPS is required."], ["No EPS in a year with disc ops", "amount", "EPS is still required."]]],
      ["Stock options: where do they enter EPS?", "Diluted EPS only (treasury stock method), when dilutive", [["Basic and diluted", "account", "Not basic."], ["Basic only", "account", "Options never enter basic."], ["Neither", "account", "They enter diluted when dilutive."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Basic EPS: actual weighted shares (+ contingent shares with conditions met). Diluted: also potential common shares that are dilutive (options via treasury stock method, convertibles via if-converted).",
      note: "Basic: no options/convertibles. Diluted: add dilutive ones only. Public cos: EPS on the face (continuing ops + NI).",
    };
  }),

  T("EPS-06", "EQ", "c", "Restating comparative EPS after a split", [1553], { ni1: rg(200, 800, 10), ni2: rg(200, 900, 10), sh: rg(50, 200, 10), add: rg(10, 50, 5), m: [3, 4, 6], split: [2, 3] }, (v) => {
    const k = 1000;
    const y1 = r2(v.ni1 * k / (v.sh * k * v.split));
    const w2 = (v.sh * k + v.add * k * (12 - v.m) / 12) * v.split;
    const y2 = r2(v.ni2 * k / w2);
    return {
      text: `Halden had ${(v.sh * k).toLocaleString()} shares all of Year 1 (net income ${$(v.ni1 * k)}). In Year 2 it issued ${(v.add * k).toLocaleString()} shares on ${MONTHS[v.m]} 1 and then declared a ${v.split}-for-1 split in December; Year 2 net income was ${$(v.ni2 * k)}. In the Year 2 comparative statements, what EPS is shown for Year 1? (two decimals)`,
      fields: [num("Year 1 EPS as restated", y1, [[r2(v.ni1 * k / (v.sh * k)), "timing", "Splits are applied retroactively to all periods presented."]], 0.006)],
      why: `${$(v.ni1 * k)} ÷ (${(v.sh * k).toLocaleString()} × ${v.split}) = $${y1.toFixed(2)}. (Year 2: ${$(v.ni2 * k)} ÷ ${w2.toLocaleString()} = $${y2.toFixed(2)}.)`,
      note: "Splits/stock dividends (even after year-end but before issuance) restate all periods' share counts.",
    };
  }),
];
