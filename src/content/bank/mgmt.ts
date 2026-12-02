import { $, T, at, idx, num, r0, rg } from "./_kit";

export default [
  T("MGMT-01", "MGMT", "c", "Budget variances against the master budget", [422, 522, 904, 1058, 1221, 1431, 2081, 1908], {
    bu: rg(10, 80, 1), bp: rg(20, 80, 1), bvc: rg(10, 60, 1), bfc: rg(50, 500, 10), du: rg(-15, 15, 1), dp: rg(-4, 4, 1), dv: rg(-4, 4, 1), df: rg(-30, 30, 5), m: idx(4),
  }, (v0) => {
    const k = 1000;
    const v: Record<string, number> = { ...v0, au: Math.round(v0.bu * (1 + v0.du / 100)), ap: v0.bp + v0.dp, avc: v0.bvc + v0.dv, afc: v0.bfc + v0.df };
    const bCM = v.bu * k * (v.bp - v.bvc), aCM = v.au * k * (v.ap - v.avc);
    const bOI = bCM - v.bfc * k, aOI = aCM - v.afc * k;
    const bVC = v.bu * k * v.bvc, aVC = v.au * k * v.avc;
    const [label, diff, fav] = at([
      ["Contribution margin variance", aCM - bCM, aCM >= bCM],
      ["Operating income variance", aOI - bOI, aOI >= bOI],
      ["Variable cost variance", bVC - aVC, aVC <= bVC],
      ["Budgeted contribution margin ratio (%)", Math.round((v.bp - v.bvc) / v.bp * 10000) / 100, true],
    ] as const, v.m);
    const isRatio = v.m === 3;
    return {
      text: `Halden's master budget: ${(v.bu * k).toLocaleString()} units at $${v.bp}, variable cost $${v.bvc}/unit, fixed costs ${$(v.bfc * k)}. Actual: ${(v.au * k).toLocaleString()} units at $${v.ap}, variable cost $${v.avc}/unit, fixed costs ${$(v.afc * k)}. What is the ${label.toLowerCase()}?${isRatio ? " (two decimals)" : " Enter favorable as positive, unfavorable as negative."}`,
      fields: [num(label, isRatio ? diff : diff, isRatio ? [
        [Math.round(v.bvc / v.bp * 10000) / 100, "flip", "CM ratio = (price − variable cost) ÷ price."],
      ] : [
        [-diff, "flip", "Favorable = better for income (more revenue/CM, less cost)."],
        ...(v.m === 0 ? [[r0((v.au * k * v.ap) - (v.bu * k * v.bp)), "raw", "That's the revenue variance; CM also reflects variable costs."] as [number, "raw", string]] : []),
        ...(v.m === 1 ? [[aCM - bCM, "raw", "Operating income also includes the fixed-cost difference."] as [number, "raw", string]] : []),
      ], isRatio ? 0.006 : 1)],
      why: isRatio ? `($${v.bp} − $${v.bvc}) ÷ $${v.bp} = ${diff}%.` : `Budget ${label.startsWith("Contribution") ? `CM ${$(bCM)}` : label.startsWith("Operating") ? `OI ${$(bOI)}` : `VC ${$(bVC)}`} vs actual ${label.startsWith("Contribution") ? `CM ${$(aCM)}` : label.startsWith("Operating") ? `OI ${$(aOI)}` : `VC ${$(aVC)}`} → ${$(Math.abs(diff))} ${fav ? "favorable" : "unfavorable"}.`,
      note: "Static (master) budget variance = actual − budget at budgeted volume. Favorable when it helps income.",
    };
  }, (v) => v.bp > v.bvc + 5 && v.bfc + v.df > 0),
];
