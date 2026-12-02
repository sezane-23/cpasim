import { $, T, at, idx, num, pct, pick, pv1, pvA, r0, rg, f4, ftol } from "./_kit";

const pvDue = (r: number, n: number) => pvA(r, n - 1) + 1;

export default [
  T("LSE-01", "LSE", "x", "Is it a lease? Is it a finance lease?", [201, 312, 431, 1138, 1342, 1434, 868], { i: idx(5) }, (v) => {
    const q = at([
      ["Which arrangement contains a lease for Halden?", "Subleasing a specified warehouse unit for three years", [["Storage space the provider can swap at any time for its own benefit", "account", "A substantive substitution right means no identified asset."], ["Capacity on a pipeline that isn't physically distinct", "account", "A non-distinct portion of capacity isn't an identified asset."], ["Space chosen by the lessor each month", "account", "No identified asset if the supplier decides."]]],
      ["Under U.S. GAAP, a lease term that's a 'major part' of the asset's remaining economic life is generally taken to be", "75% or more", [["50% or more", "amount", "The common benchmark is 75%."], ["90% or more", "amount", "90% is the present value benchmark."], ["Any part over 25%", "amount", "No."]]],
      ["Which feature alone makes Halden's equipment lease a finance lease?", "A purchase option Halden is reasonably certain to exercise", [["Lease payments that are fixed", "account", "Fixed payments don't decide classification."], ["A lease term of 50% of economic life", "amount", "Needs to be a major part (≈75%)."], ["The lessor is a bank", "account", "Irrelevant."]]],
      ["Halden leases a machine for 10 years; its economic life is 12. Classification?", "Finance lease: 83% of economic life is a major part", [["Operating lease", "amount", "83% exceeds the 75% benchmark."], ["Not a lease", "account", "It's a lease."], ["Short-term lease", "timing", "Short-term is 12 months or less."]]],
      ["Can Halden elect the fair value option for its lease liabilities?", "No: lease assets and liabilities aren't eligible", [["Yes, lease by lease", "account", "Leases are excluded from the FVO."], ["Only for finance leases", "account", "Not eligible."], ["Only for operating leases", "account", "Not eligible."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "A lease conveys control of an identified asset. Finance lease if any: ownership transfers, purchase option reasonably certain, term ≥ major part (≈75%) of life, PV ≥ substantially all (≈90%) of FV, or specialized asset.",
      note: "Finance lease if ANY (OWNES): Ownership transfers, Written purchase option reasonably certain, Net PV ≥ ~90% of FV, Economic life ≥ ~75%, Specialized asset.",
    };
  }),

  T("LSE-02", "LSE", "c", "Lessee: initial lease liability and ROU asset", [274, 311, 855, 944], {
    pmt: rg(10, 150, 5), n: [4, 5, 6, 8, 10], r: [0.06, 0.08, 0.09, 0.1], due: idx(2), gv: rg(0, 30, 5), idc: rg(0, 10, 1),
  }, (v) => {
    const k = 1000;
    const pvPay = f4(v.due ? pvDue(v.r, v.n) : pvA(v.r, v.n)) * v.pmt * k;
    const pvRes = v.gv * k * f4(pv1(v.r, v.n));
    const tab = `\nFactors at ${pct(v.r)}, ${v.n} periods: PV ordinary annuity ${f4(pvA(v.r, v.n))}; PV annuity due ${f4(pvDue(v.r, v.n))}; PV of 1 ${f4(pv1(v.r, v.n))}.`;
    const liab = r0(pvPay + pvRes);
    const rou = liab + v.idc * k;
    return {
      text: `Halden leases delivery equipment: ${v.n} annual payments of ${$(v.pmt * k)}, ${v.due ? "the first due at signing" : "the first due one year from now"}. ${v.gv ? `Halden guarantees a residual value of ${$(v.gv * k)} (expects to owe it in full). ` : ""}${v.idc ? `Halden pays ${$(v.idc * k)} of initial direct costs. ` : ""}Its incremental borrowing rate is ${pct(v.r)} (lessor's rate unknown). What is the right-of-use asset at commencement?${tab}`,
      fields: [num("ROU asset", rou, [
        [r0(f4(v.due ? pvA(v.r, v.n) : pvDue(v.r, v.n)) * v.pmt * k + pvRes) + v.idc * k, "timing", v.due ? "Payments start at signing: annuity due." : "First payment in a year: ordinary annuity."],
        [r0(pvPay) + v.idc * k, "raw", "Include the PV of the guaranteed residual Halden expects to pay."],
        [liab, "allocate", "Initial direct costs are added to the ROU asset."],
        [v.pmt * k * v.n + v.gv * k + v.idc * k, "raw", "Discount the payments to present value."],
      ], ftol(rou))],
      why: `Liability = PV of payments ${$(pvPay)}${v.gv ? ` + PV of residual ${$(pvRes)}` : ""} = ${$(liab)}. ROU = liability + IDC ${$(v.idc * k)} = ${$(rou)}.`,
      note: "Lessee: liability = PV of lease payments (incl. probable guaranteed residual, reasonably certain purchase option). ROU = liability + IDC + prepaid − incentives.",
    };
  }),

  T("LSE-03", "LSE", "c", "Lease liability after payments", [607, 944, 1772, 1842, 1865, 189, 399], {
    liab: rg(100, 600, 5), pmt: rg(20, 120, 5), r: [0.06, 0.08, 0.1], due: idx(2), yrs: [1, 2],
  }, (v) => {
    const k = 1000;
    let L = v.liab * k;
    if (v.due) L -= v.pmt * k; // payment at commencement
    for (let y = 1; y <= v.yrs; y++) {
      if (v.due) { if (y < v.yrs) { L = L * (1 + v.r) - v.pmt * k; } else { L = L * (1 + v.r); } }
      else { L = L * (1 + v.r) - v.pmt * k; }
    }
    const ans = r0(L);
    return {
      text: `Halden's lease liability at commencement (Jan 1, Year 1) is ${$(v.liab * k)}, at ${pct(v.r)}. Annual payments of ${$(v.pmt * k)} are made ${v.due ? "each Jan 1, starting at commencement" : "each Dec 31"}. What is the lease liability at Dec 31, Year ${v.yrs}${v.due ? " (before the next Jan 1 payment)" : ""}?`,
      fields: [num("Lease liability", ans, [
        [r0(v.liab * k - v.pmt * k * (v.yrs + (v.due ? 0 : 0))), "raw", "Interest accrues on the outstanding balance; each payment covers interest first."],
        [r0(v.due ? (v.liab * k) * Math.pow(1 + v.r, v.yrs) - v.pmt * k * v.yrs : v.liab * k * (1 + v.r)), "timing", v.due ? "The first payment at commencement is all principal." : "Apply each year's payment."],
      ], 2)],
      why: v.due ? "Payment at commencement reduces principal; then interest accrues for the year; later payments come on Jan 1." : "Each year: balance × (1 + rate) − payment.",
      note: "Liability roll: (beginning − payments at start) × (1 + r) − payments at end. Annuity due: first payment is all principal.",
    };
  }, (v) => v.liab * v.r < v.pmt && v.pmt < v.liab),

  T("LSE-04", "LSE", "c", "Amortizing the ROU asset", [340, 1540, 1569, 855, 311], { rou: rg(50, 400, 10), term: [3, 4, 5], life: [6, 8, 10], po: idx(2), salv: rg(0, 20, 5) }, (v) => {
    const k = 1000;
    const ans = r0(v.po ? (v.rou - v.salv) * k / v.life : v.rou * k / v.term);
    return {
      text: `Halden records a finance-lease ROU asset of ${$(v.rou * k)} for equipment with a ${v.term}-year lease term and a ${v.life}-year economic life.${v.po ? ` Halden is reasonably certain to exercise a purchase option and expects ${$(v.salv * k)} of salvage at the end of the asset's life.` : " Ownership doesn't transfer and there's no purchase option."} What is annual straight-line amortization?`,
      fields: [num("Annual amortization", ans, [
        [r0(v.po ? v.rou * k / v.term : v.rou * k / v.life), "timing", v.po ? "If Halden will own the asset, amortize over its useful life." : "Without ownership transfer, amortize over the lease term."],
        ...(v.po ? [[r0(v.rou * k / v.life), "raw", "Subtract expected salvage when the asset will be Halden's."] as [number, "raw", string]] : []),
      ])],
      why: v.po ? `(${$(v.rou * k)} − ${$(v.salv * k)}) ÷ ${v.life} years = ${$(ans)}.` : `${$(v.rou * k)} ÷ ${v.term}-year term = ${$(ans)}.`,
      note: "Finance ROU amortization: useful life if ownership transfers/purchase option reasonably certain; otherwise shorter of term and life.",
    };
  }, (v) => v.salv < v.rou),

  T("LSE-05", "LSE", "c", "Operating lease with rent holidays or incentives", [749, 1072], {
    rent: rg(2, 30, 1), months: [36, 48, 60], free: [2, 3, 4, 6], cash: rg(0, 20, 5), ask: [3, 6, 7, 12],
  }, (v) => {
    const k = 1000;
    const total = v.rent * k * (v.months - v.free) - v.cash * k;
    const per = total / v.months;
    const ans = r0(per * v.ask);
    return {
      text: `Halden signs a ${v.months}-month operating lease for a showroom at ${$(v.rent * k)} a month, with the first ${v.free} months free${v.cash ? ` and a ${$(v.cash * k)} cash incentive from the landlord` : ""}. What lease cost does Halden recognize for the first ${v.ask} months?`,
      fields: [num("Lease cost", ans, [
        [r0(v.rent * k * Math.max(0, v.ask - v.free)), "timing", "Operating lease cost is straight-line over the whole term, including free months."],
        [r0(v.rent * k * v.ask), "allocate", "Spread the total net payments evenly."],
      ])],
      why: `Total net payments ${$(total)} ÷ ${v.months} = ${$(per)} a month × ${v.ask} = ${$(ans)}.`,
      note: "Operating lease cost: single straight-line expense of total payments (net of incentives) over the term.",
    };
  }),

  T("LSE-06", "LSE", "c", "Leasehold improvements: amortization period", [1292, 1910, 2091, 2194], {
    cost: rg(20, 300, 10), life: [8, 10, 15, 20], term: [5, 8, 10, 12, 20], renew: [0, 4, 5], certain: idx(2),
  }, (v) => {
    const k = 1000;
    const leaseYrs = v.term + (v.certain ? v.renew : 0);
    const per = Math.min(v.life, leaseYrs);
    const ans = r0(v.cost * k / per);
    return {
      text: `Halden spends ${$(v.cost * k)} on improvements to a leased warehouse. The improvements' useful life is ${v.life} years; ${v.term} years remain on the lease${v.renew ? `, with a ${v.renew}-year renewal option that Halden is ${v.certain ? "reasonably certain" : "not reasonably certain"} to exercise` : ""}. What is annual amortization?`,
      fields: [num("Annual amortization", ans, [
        [r0(v.cost * k / v.life), "timing", "Use the shorter of the improvements' life and the lease term."],
        ...(v.renew ? [[r0(v.cost * k / Math.min(v.life, v.certain ? v.term : v.term + v.renew)), "timing", v.certain ? "Include renewal periods that are reasonably certain." : "Ignore renewals that aren't reasonably certain."] as [number, "timing", string]] : []),
      ])],
      why: `Shorter of ${v.life}-year life and ${leaseYrs}-year lease term = ${per} years. ${$(v.cost * k)} ÷ ${per} = ${$(ans)}.`,
      note: "Leasehold improvements: amortize over shorter of useful life or lease term (incl. reasonably certain renewals).",
    };
  }),

  T("LSE-07", "LSE", "x", "Interest capitalization: which assets qualify", [672, 1073, 2150, 1544], { i: idx(3) }, (v) => {
    const q = at([
      ["For which asset can Halden capitalize interest during construction?", "A custom-built order for a specific customer (discrete project)", [["Inventory it manufactures routinely in large quantities", "account", "Routine inventory doesn't qualify."], ["Assets already in use", "timing", "Capitalization stops when the asset is ready."], ["Land held with no development", "account", "Land alone doesn't qualify until development starts."]]],
      ["Halden builds its own office building from Apr 1 to Sep 30 and moves in Oct 1. When is interest capitalized?", "Only during construction, Apr 1 to Sep 30", [["All year", "timing", "Only during the construction period."], ["From Oct 1", "timing", "After it's ready, interest is expensed."], ["Never for own-use buildings", "account", "Own-use assets qualify."]]],
      ["Which asset category does NOT qualify for interest capitalization?", "High-volume inventory produced on a routine, repetitive basis", [["A building for Halden's own use", "account", "It qualifies."], ["Real estate developed for sale as a discrete project", "account", "Qualifies."], ["Land improvements under construction", "account", "Qualifies during construction."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Interest is capitalized on assets constructed for own use or as discrete projects for sale/lease, only during the period of construction.",
      note: "Capitalize interest: self-constructed / discrete projects, during construction. Not: routine inventory, assets in use, idle land.",
    };
  }),
];
