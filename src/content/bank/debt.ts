import { $, MONTHS, T, at, f4, ftol, idx, je, num, pct, pick, pv1, pvA, r0, rg } from "./_kit";

export default [
  T("DEBT-01", "DEBT", "x", "Kinds of bonds", [207, 1381, 1558, 1893], { i: idx(3) }, (v) => {
    const q = at([
      ["Halden wants part of a bond issue to mature every year for ten years. What kind of bonds are these?", "Serial bonds", [["Term bonds", "account", "Term bonds all mature on one date."], ["Debenture bonds", "account", "Debenture describes security (unsecured), not the maturity pattern."], ["Sinking fund bonds", "account", "A sinking fund saves up for one maturity date; the bonds still mature together."]]],
      ["Halden issues bonds backed only by its general credit, with no collateral. What are they called?", "Debenture bonds", [["Mortgage bonds", "account", "Mortgage bonds are secured by real property."], ["Serial bonds", "account", "Serial describes maturity in installments, not security."], ["Collateral trust bonds", "account", "Those are secured by securities held in trust."]]],
      ["Which bonds in Halden's portfolio will all come due on the same date?", "Term bonds", [["Serial bonds", "account", "Serial bonds mature in installments."], ["Convertible bonds", "account", "Convertible describes conversion into stock, not maturity."], ["Callable bonds", "timing", "Callable bonds can be retired early, but that's an option, not a maturity pattern."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Maturity pattern: term (one date) vs serial (installments). Security: debenture (unsecured) vs mortgage or collateral trust (secured).",
      note: "Serial = installments. Term = one date. Debenture = unsecured.",
    };
  }),

  T("DEBT-02", "DEBT", "c", "Price a bond issue", [1113, 381, 1750, 954], {
    face: rg(200, 1000, 50), cr: [0.06, 0.08, 0.1], mr: [0.05, 0.07, 0.09, 0.11, 0.12], yrs: [5, 8, 10],
  }, (v) => {
    const F = v.face * 1000;
    const i = v.mr / 2, n = v.yrs * 2, c = (F * v.cr) / 2;
    const price = r0(c * f4(pvA(i, n)) + F * f4(pv1(i, n)));
    const annual = r0(F * v.cr * f4(pvA(v.mr, v.yrs)) + F * f4(pv1(v.mr, v.yrs)));
    const tab = `PV factors — ${pct(i)}, ${n} periods: annuity ${f4(pvA(i, n))}, single sum ${f4(pv1(i, n))}. ${pct(v.mr)}, ${v.yrs} periods: annuity ${f4(pvA(v.mr, v.yrs))}, single sum ${f4(pv1(v.mr, v.yrs))}. ${pct(v.cr / 2)}, ${n} periods: annuity ${f4(pvA(v.cr / 2, n))}, single sum ${f4(pv1(v.cr / 2, n))}.`;
    const stated = F;
    return {
      text: `Halden issues ${$(F)} of ${v.yrs}-year, ${pct(v.cr)} bonds paying interest semiannually. The market rate for similar bonds is ${pct(v.mr)}. What are the issue proceeds?\n${tab}`,
      fields: [num("Issue price", price, [
        [annual, "timing", "Interest is paid twice a year: use half the market rate and twice the number of periods."],
        [stated, "raw", "Face value only results when the coupon equals the market rate."],
        [r0(c * f4(pvA(v.cr / 2, n)) + F * f4(pv1(v.cr / 2, n))), "carrying", "Discount the cash flows at the market rate, not the coupon rate."],
      ], ftol(price))],
      why: `Coupon ${$(c)} per period × ${f4(pvA(i, n))} + ${$(F)} × ${f4(pv1(i, n))} = ${$(price)}. ${price > F ? "Coupon above market → premium." : "Coupon below market → discount."}`,
      note: "Bond price = PV of coupons + PV of face, both at the MARKET rate per period.",
    };
  }, (v) => v.cr !== v.mr),

  T("DEBT-03", "DEBT", "c", "Carrying amount after one interest period", [381, 1120, 1212, 300], {
    face: rg(100, 800, 50), cr: [0.06, 0.08, 0.1], mr: [0.05, 0.07, 0.09, 0.11], yrs: [5, 10],
  }, (v) => {
    const F = v.face * 1000;
    const cv0 = r0(F * v.cr * pvA(v.mr, v.yrs) + F * pv1(v.mr, v.yrs));
    const intExp = r0(cv0 * v.mr), cash = r0(F * v.cr);
    const cv1 = cv0 + intExp - cash;
    return {
      text: `On Jan 1 Halden issued ${$(F)} face of ${v.yrs}-year bonds for ${$(cv0)}. The coupon is ${pct(v.cr)} paid annually each Dec 31; the market rate at issue was ${pct(v.mr)}. Using the effective interest method, what is the bonds' carrying amount at Dec 31 after the first payment?`,
      fields: [num("Carrying amount", cv1, [
        [cv0, "timing", "Amortize the premium or discount for the year."],
        [F, "raw", "Carrying amount moves toward face over time; it isn't face yet."],
        [cv0 - intExp + cash, "flip", "Discount: carrying amount rises. Premium: carrying amount falls. Check the direction."],
        [cv0 + r0(F * v.mr) - cash, "carrying", "Interest expense = carrying amount × market rate, not face × market rate."],
      ], 2)],
      why: `Interest expense ${$(cv0)} × ${pct(v.mr)} = ${$(intExp)}; cash ${$(F)} × ${pct(v.cr)} = ${$(cash)}. Amortization ${$(Math.abs(intExp - cash))} ${intExp > cash ? "added" : "subtracted"}: ${$(cv1)}.`,
      note: "Effective interest: expense = CV × market rate; cash = face × coupon; difference moves CV toward face.",
    };
  }, (v) => v.cr !== v.mr),

  T("DEBT-04", "DEBT", "c", "Bonds sold between interest dates", [569, 712, 810, 1945, 2376, 1812], {
    face: rg(200, 2000, 100), price: [94, 97, 98, 99, 101, 102, 103], cr: [0.06, 0.08, 0.09, 0.1, 0.12], mo: rg(1, 5, 1), i: idx(2), costs: rg(0, 15, 5),
  }, (v) => {
    const F = v.face * 1000;
    const px = F * v.price / 100;
    const acc = r0(F * v.cr * v.mo / 12);
    const costs = v.costs * 1000;
    const cash = r0(px + acc - (v.i ? costs : 0));
    return {
      text: `Halden's ${pct(v.cr)} bonds (${$(F)} face) pay interest each Jan 1 and Jul 1 and are dated Jan 1. They're sold on ${MONTHS[v.mo]} 1 at ${v.price} plus accrued interest${v.i ? `, and Halden pays ${$(costs)} of issue costs out of the proceeds` : ""}. ${v.i ? "What net cash does Halden receive?" : "How much cash does Halden receive?"}`,
      fields: [num(v.i ? "Net cash received" : "Cash received", cash, [
        [r0(px), "raw", "Buyers also pay the interest accrued since the last interest date; Halden refunds it on the next payment."],
        [r0(px + F * v.cr * v.mo / 12 * 2), "timing", `Count the months from Jan 1 to ${MONTHS[v.mo]} 1: ${v.mo}.`],
        [r0(F + acc - (v.i ? costs : 0)), "raw", `Bonds sold at ${v.price}% of face, not at face.`],
        [r0(px + acc), "allocate", "Issue costs paid from the proceeds reduce the cash received."],
      ])],
      why: `Price ${v.price}% × ${$(F)} = ${$(px)} + accrued interest ${$(F)} × ${pct(v.cr)} × ${v.mo}/12 = ${$(acc)}${v.i ? ` − issue costs ${$(costs)}` : ""} = ${$(cash)}.`,
      note: "Between interest dates: cash = price + accrued interest since last date (− issue costs). Accrued interest is a payable, not part of the bond's carrying amount.",
    };
  }, (v) => v.i === 0 || v.costs > 0),

  T("DEBT-05", "DEBT", "c", "Interest expense for a partial year", [499, 1643, 411, 560, 1872, 221, 547], {
    p: rg(100, 900, 50), r: [0.06, 0.08, 0.1, 0.12, 0.15], m: rg(2, 11, 1),
  }, (v) => {
    const P = v.p * 1000;
    const mo = 12 - v.m;
    const ans = r0(P * v.r * mo / 12);
    return {
      text: `Halden issued a ${$(P)}, ${pct(v.r)} note payable on ${MONTHS[v.m]} 1. Interest is paid annually on the anniversary date. What interest expense (and interest payable) does Halden record at Dec 31?`,
      fields: [num("Interest expense", ans, [
        [r0(P * v.r), "timing", `Only ${mo} months have passed since ${MONTHS[v.m]} 1.`],
        [r0(P * v.r * (mo + 1) / 12), "timing", `Count from ${MONTHS[v.m]} 1 to Dec 31: ${mo} months.`],
        [r0(P * v.r * (mo - 1) / 12), "timing", `Count from ${MONTHS[v.m]} 1 to Dec 31: ${mo} months.`],
      ])],
      why: `${$(P)} × ${pct(v.r)} × ${mo}/12 = ${$(ans)}.`,
      note: "Accrued interest = principal outstanding × rate × months since last payment / 12.",
    };
  }),

  T("DEBT-06", "DEBT", "c", "Gain or loss when bonds are retired early", [236, 1263, 229, 319, 2145], {
    face: rg(200, 1500, 100), cvp: rg(-60, 80, 5), call: [96, 98, 101, 102, 103, 104, 105], costs: rg(0, 20, 5),
  }, (v) => {
    const F = v.face * 1000;
    const cv = F + v.cvp * 1000 - v.costs * 1000;
    const paid = F * v.call / 100;
    const gl = cv - paid;
    return {
      text: `Halden retires all ${$(F)} of its bonds at ${v.call} (excluding accrued interest, paid separately). At retirement, the unamortized ${v.cvp >= 0 ? "premium" : "discount"} is ${$(Math.abs(v.cvp * 1000))}${v.costs ? ` and unamortized debt issue costs are ${$(v.costs * 1000)}` : ""}. What gain (positive) or loss (negative) does Halden report?`,
      fields: [num("Gain (loss)", gl, [
        [F - paid, "carrying", "Compare the price to the carrying amount (face adjusted for premium/discount and issue costs), not face."],
        [-gl, "flip", "Paid less than carrying amount = gain; more = loss."],
        [F + v.cvp * 1000 - paid, "carrying", "Unamortized issue costs reduce the carrying amount too."],
      ])],
      why: `Carrying amount = ${$(F)} ${v.cvp >= 0 ? "+" : "−"} ${$(Math.abs(v.cvp * 1000))}${v.costs ? ` − ${$(v.costs * 1000)}` : ""} = ${$(cv)}. Paid ${$(paid)}. ${gl >= 0 ? "Gain" : "Loss"} ${$(Math.abs(gl))}, in continuing operations.`,
      note: "Extinguishment gain/loss = net carrying amount − reacquisition price. Ordinary, in continuing operations.",
    };
  }, (v) => v.face * 10 * v.call !== v.face * 1000 + v.cvp * 1000 - v.costs * 1000),

  T("DEBT-07", "DEBT", "e", "Record bonds issued at a discount", [1546], { face: rg(50, 900, 50), px: [96, 97, 98, 99] }, (v) => {
    const F = v.face * 1000, cash = F * v.px / 100;
    return {
      text: `Halden issues ${$(F)} face of bonds at ${v.px} on an interest date. Record the issue.`,
      key: je(["Cash", cash, 0], ["Discount on bonds payable", F - cash, 0], ["Bonds payable", 0, F]),
      traps: [{ v: cash, kind: "raw", msg: "Bonds payable is always credited at face. The shortfall goes to the discount account." }],
      wrongAcct: { "Interest expense": "Nothing's expensed at issue. The discount is amortized into interest over the bond's life." },
      why: `Cash ${$(cash)}, discount ${$(F - cash)}, bonds payable at face ${$(F)}.`,
      note: "Issue at discount: Dr Cash, Dr Discount (contra-liability), Cr Bonds payable at face.",
    };
  }),

  T("DEBT-08", "DEBT", "x", "How premiums and discounts behave", [400, 404, 949, 1463, 1785, 1700, 809, 1171, 1879, 785], { i: idx(6) }, (v) => {
    const q = at([
      ["Halden's bonds were issued at a premium. Under the effective interest method, what happens to interest expense each period?", "It decreases, because the carrying amount falls", [["It increases", "flip", "Premium amortization lowers the carrying amount, so CV × rate gets smaller."], ["It stays constant", "amount", "Constant expense is straight-line, not effective interest."], ["It equals the cash paid", "raw", "Expense is below cash on a premium bond."]]],
      ["Halden's bonds were issued at a discount. How does interest expense compare with cash interest paid?", "Expense is higher than the cash paid, and rises each period", [["Expense is lower than cash paid", "flip", "That's a premium bond."], ["They're equal", "raw", "Discount amortization adds to expense."], ["Expense is higher but falls each period", "flip", "The carrying amount rises toward face, so expense rises."]]],
      ["Over the life of a discount bond, total interest expense equals", "Total cash interest paid plus the original discount", [["Total cash interest paid", "raw", "The discount is extra cost, recognized over the life."], ["Cash interest paid minus the discount", "flip", "Subtracting applies to a premium."], ["The discount only", "raw", "Cash interest is part of the cost too."]]],
      ["Interest payable on Halden's premium bonds at each payment date is", "Face amount × stated (coupon) rate × time", [["Carrying amount × market rate", "account", "That's interest expense, not the payable."], ["Face × market rate", "account", "Cash interest uses the contract (stated) rate."], ["Carrying amount × stated rate", "carrying", "Payments are based on face."]]],
      ["The closer the coupon rate is to the market rate at issue, the", "Smaller the premium or discount, and the less amortization each period", [["Larger the amortization", "flip", "Small gap → small premium/discount → small amortization."], ["More the amortization changes with market rates", "timing", "Amortization uses the rate at issue; later market moves don't change it."], ["Higher the interest expense always", "amount", "Not necessarily: it depends on premium vs discount."]]],
      ["A bookkeeper says amortizing a premium credits the premium account. What's right?", "Amortizing a premium debits the premium account, reducing the carrying amount", [["The statement is correct", "flip", "The premium is a credit balance; amortizing it is a debit."], ["Amortization credits interest expense", "flip", "Premium amortization reduces interest expense, but the entry to the premium account is a debit."], ["Premiums aren't amortized", "amount", "Premiums and discounts are amortized over the bond's life."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Effective interest: expense = carrying amount × market rate; cash = face × coupon. Discount → CV rises, expense rises. Premium → CV falls, expense falls.",
      note: "Premium: expense < cash, falling. Discount: expense > cash, rising. Both move CV toward face.",
    };
  }),

  T("DEBT-09", "DEBT", "c", "Effective rate on a zero-coupon bond", [706], { cv: rg(400, 900, 50), r: [0.06, 0.08, 0.09, 0.1] }, (v) => {
    const cv = v.cv * 1000, amort = r0(cv * v.r);
    return {
      text: `Halden's zero-coupon bonds had a carrying amount of ${$(cv)} at the start of the year. Discount amortization (all of interest expense) was ${$(amort)} for the year. What is the effective interest rate, in percent?`,
      fields: [num("Effective rate (%)", v.r * 100, [[r0(amort / (cv + amort) * 10000) / 100, "carrying", "Divide by the carrying amount at the START of the period."]], 0.06)],
      why: `Zero coupon: interest expense = discount amortization. ${$(amort)} ÷ ${$(cv)} = ${pct(v.r)}.`,
      note: "Zero-coupon: all interest = amortization; effective rate = amortization ÷ beginning CV.",
    };
  }),

  T("DEBT-10", "DEBT", "c", "Bond issue costs and the carrying amount", [391, 836], {
    face: rg(200, 1000, 50), px: [99, 100, 101, 102, 103], u: rg(5, 30, 5), p: rg(5, 25, 5), e: rg(2, 10, 1),
  }, (v) => {
    const F = v.face * 1000, proceeds = F * v.px / 100, costs = (v.u + v.p + v.e) * 1000;
    const cv = proceeds - costs;
    return {
      text: `Halden issues ${$(F)} face of bonds at ${v.px}. It pays underwriter fees of ${$(v.u * 1000)}, legal and promotion costs of ${$(v.p * 1000)}, and printing costs of ${$(v.e * 1000)}. What is the bonds' carrying amount right after issue?`,
      fields: [num("Carrying amount", cv, [
        [proceeds, "allocate", "Debt issue costs reduce the carrying amount, like a discount."],
        [F - costs, "raw", `The bonds sold at ${v.px}, not at face.`],
        [proceeds + costs, "flip", "Issue costs are a deduction from the liability."],
      ])],
      why: `Proceeds ${$(proceeds)} − issue costs ${$(costs)} = ${$(cv)}. Costs are amortized into interest expense over the bond's life.`,
      note: "Debt issue costs = direct deduction from the bond liability (like a discount), amortized to interest.",
    };
  }),

  T("DEBT-11", "DEBT", "c", "Note issued for services or assets with no stated rate", [394, 842, 1137], {
    pmt: rg(10, 60, 5), n: [4, 5, 6, 8], r: [0.08, 0.1, 0.12], i: idx(2),
  }, (v) => {
    const P = v.pmt * 1000;
    const ord = r0(P * f4(pvA(v.r, v.n)));
    const due = r0(P * f4(pvA(v.r, v.n - 1)) + P);
    const tab = `\nPV of an ordinary annuity at ${pct(v.r)}: ${v.n - 1} periods ${f4(pvA(v.r, v.n - 1))}; ${v.n} periods ${f4(pvA(v.r, v.n))}.`;
    const after = due - P;
    return {
      text: v.i === 0
        ? `Halden buys equipment by signing a note: ${v.n} annual payments of ${$(P)}, the first one year from today, with no stated interest. Halden's borrowing rate is ${pct(v.r)}. At what amount does Halden record the note?${tab}`
        : `Halden signs a noninterest-bearing note for consulting work: ${v.n} annual payments of ${$(P)}, the first due today (paid at signing). The imputed rate is ${pct(v.r)}. What is the note's carrying amount right after the first payment?${tab}`,
      fields: [num("Note carrying amount", v.i === 0 ? ord : after, [
        [P * v.n, "raw", "With no stated rate, record at present value using an imputed rate."],
        [v.i === 0 ? due : due, v.i === 0 ? "timing" : "timing", v.i === 0 ? "First payment is in a year: ordinary annuity." : "Subtract the payment made at signing."],
        [v.i === 0 ? ord - P : ord, "carrying", v.i === 0 ? "Nothing's been paid yet." : "Payments start today: annuity due."],
      ], ftol(v.i === 0 ? ord : after))],
      why: v.i === 0 ? `PV ordinary annuity: ${$(P)} × ${f4(pvA(v.r, v.n))} = ${$(ord)}.` : `PV annuity due ${$(due)} − first payment ${$(P)} = ${$(after)}.`,
      note: "No stated rate → record at PV with an imputed rate. Annuity due if the first payment is today.",
    };
  }),

  T("DEBT-12", "DEBT", "c", "Troubled debt restructuring: settle with an asset", [1935, 308, 1190, 440], {
    debt: rg(100, 300, 10), fv: rg(50, 200, 10), cv: rg(40, 220, 10), i: idx(2),
  }, (v) => {
    const D = v.debt * 1000, FV = v.fv * 1000, CV = v.cv * 1000;
    const restr = D - FV, asset = FV - CV;
    const askAsset = v.i === 1;
    return {
      text: `Halden can't pay a ${$(D)} note. The lender accepts land with a carrying amount of ${$(CV)} and a fair value of ${$(FV)} in full settlement. ${askAsset ? "What gain (loss) does Halden report on transferring the land? (loss negative)" : "What gain does Halden report on restructuring the debt?"}`,
      fields: [num(askAsset ? "Gain (loss) on the land" : "Gain on restructuring", askAsset ? asset : restr, [
        [D - CV, "allocate", "Split it: land book vs fair value is one result; debt vs fair value of what's given is the other."],
        [askAsset ? restr : asset, "allocate", askAsset ? "That's the restructuring gain. The asset result compares fair value with book value." : "That's the result on the land. The restructuring gain compares the debt with the land's fair value."],
      ])],
      why: `Asset: FV ${$(FV)} − CV ${$(CV)} = ${$(asset)}. Debt: ${$(D)} − FV ${$(FV)} = ${$(restr)} restructuring gain.`,
      note: "TDR with asset: (1) asset gain/loss = FV − CV; (2) restructuring gain = debt − FV. Two separate numbers.",
    };
  }, (v) => v.fv < v.debt && v.fv !== v.cv),

  T("DEBT-13", "DEBT", "c", "Troubled debt restructuring: modified terms", [1633, 692, 1983], {
    p: rg(500, 1500, 50), acc: rg(20, 150, 10), fut: rg(60, 105, 5),
  }, (v) => {
    const P = v.p * 1000, A = v.acc * 1000;
    const cv = P + A;
    const future = r0(cv * v.fut / 100);
    const gain = Math.max(0, cv - future);
    return {
      text: `Halden owes ${$(P)} of principal plus ${$(A)} of accrued interest. The bank restructures the loan: total future cash payments (principal and interest) will be ${$(future)}. What gain does Halden record?`,
      fields: [num("Gain on restructuring", gain, [
        [Math.max(0, P - future), "carrying", "The carrying amount includes accrued interest."],
        [cv - future < 0 ? cv - future : 0, "flip", "If future payments exceed the carrying amount, no gain; the rate is just lowered."],
      ])],
      why: `Carrying amount ${$(cv)} vs total future payments ${$(future)}. ${gain ? `Payments are lower: gain ${$(gain)}, and the debt is written down to ${$(future)} with no interest expense later.` : "Future payments cover the carrying amount: no gain; a new effective rate applies."}`,
      note: "TDR modification (debtor): gain only if total UNDISCOUNTED future payments < carrying amount (incl. accrued interest).",
    };
  }),

  T("DEBT-14", "DEBT", "x", "When is debt extinguished?", [679, 2003], {}, () => ({
    text: "Halden puts government securities into an irrevocable trust to pay off its old bonds, but bondholders haven't released Halden. What's the accounting?",
    fields: [pick("Treatment", "No extinguishment: the debt stays on the books (an in-substance defeasance)", [
      ["Extinguish the debt and recognize a gain or loss", "timing", "Debt is extinguished only by paying it or being legally released."],
      ["Net the trust assets against the bonds", "class", "No netting: the trust is an asset, the bonds a liability."],
      ["Disclose only; remove both from the balance sheet", "class", "Without a legal release, the debt remains."],
    ])],
    why: "Debt is derecognized only when Halden pays it or is legally released. Funding a trust (in-substance defeasance) doesn't do either.",
    note: "Extinguishment = paid or legally released. Defeasance trust ≠ extinguishment.",
  })),

  T("DEBT-15", "DEBT", "c", "Current portion when short-term debt is refinanced", [673, 2167, 980, 1872, 495, 1135, 1395, 1036, 1552], {
    st: rg(300, 900, 50), refi: rg(40, 100, 10), loc: rg(50, 300, 50), inst: rg(50, 200, 25),
  }, (v) => {
    const ST = v.st * 1000, refi = r0(ST * v.refi / 100 / 1000) * 1000;
    const cur = ST - refi + v.loc * 1000 + v.inst * 1000;
    return {
      text: `At Dec 31 Halden has: a ${$(ST)} note due Mar 1; a ${$(v.loc * 1000)} line-of-credit balance due in 90 days; and a 10-year note with a ${$(v.inst * 1000)} installment due next year. Before the statements are issued, Halden signs a long-term loan and uses it to refinance ${$(refi)} of the Mar 1 note; it pays the rest with cash on hand. How much debt is current?`,
      fields: [num("Current debt", cur, [
        [ST + v.loc * 1000 + v.inst * 1000, "class", "The part refinanced long-term before issuance is reclassified as noncurrent."],
        [v.loc * 1000 + v.inst * 1000, "class", "Only the refinanced part moves to noncurrent; the part paid with cash stays current."],
        [cur - v.inst * 1000, "class", "Next year's installment on long-term debt is current."],
      ])],
      why: `Current = (${$(ST)} − ${$(refi)} refinanced) + ${$(v.loc * 1000)} + ${$(v.inst * 1000)} = ${$(cur)}.`,
      note: "Short-term debt refinanced long-term before issuance (intent + ability) → noncurrent, only to the extent refinanced.",
    };
  }, (v) => v.refi < 100),
];
