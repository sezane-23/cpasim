import { $, T, at, idx, num, pick, r0, rg } from "./_kit";

export default [
  T("PSHIP-01", "PSHIP", "c", "Capital credited at formation", [264, 271, 371, 610], { fv: rg(30, 300, 5), bv: rg(10, 250, 5), mort: rg(0, 120, 5), cash: rg(0, 50, 5) }, (v) => {
    const k = 1000;
    const ans = (v.fv - v.mort + v.cash) * k;
    return {
      text: `Halden's former warehouse manager joins a new partnership contributing ${$(v.cash * k)} cash and a building with a carrying amount of ${$(v.bv * k)} on his books and fair value ${$(v.fv * k)}${v.mort ? `, subject to a ${$(v.mort * k)} mortgage the partnership assumes` : ""}. What is his initial capital balance?`,
      fields: [num("Capital balance", ans, [
        [(v.bv - v.mort + v.cash) * k, "carrying", "Noncash contributions are recorded at fair value."],
        [(v.fv + v.cash) * k, "raw", "Subtract liabilities the partnership assumes."],
      ])],
      why: `FV ${$(v.fv * k)} − mortgage ${$(v.mort * k)} + cash ${$(v.cash * k)} = ${$(ans)}.`,
      note: "Formation: capital = FV of net assets contributed (FV of assets − liabilities assumed).",
    };
  }, (v) => v.fv > v.mort),

  T("PSHIP-02", "PSHIP", "c", "Allocating income with salaries and interest", [664, 880], {
    inc: rg(-40, 200, 5), s1: rg(20, 60, 5), s2: rg(20, 60, 5), p1: [0.5, 0.6, 0.7], ask: idx(2),
  }, (v) => {
    const k = 1000;
    const rem = (v.inc - v.s1 - v.s2) * k;
    const a = v.s1 * k + r0(rem * v.p1);
    const b = v.s2 * k + r0(rem * (1 - v.p1));
    return {
      text: `Red and White share profits and losses ${Math.round(v.p1 * 100)}/${Math.round((1 - v.p1) * 100)} after salary allowances of ${$(v.s1 * k)} (Red) and ${$(v.s2 * k)} (White). Partnership ${v.inc >= 0 ? "income" : "loss"} before allowances is ${$(Math.abs(v.inc) * k)}. How much is credited to ${v.ask ? "White" : "Red"}?`,
      fields: [num(v.ask ? "White's share" : "Red's share", v.ask ? b : a, [
        [r0(v.inc * k * (v.ask ? 1 - v.p1 : v.p1)), "allocate", "Salary allowances come first; the remainder (even if negative) is split by the P&L ratio."],
        [v.ask ? v.s2 * k : v.s1 * k, "allocate", "Share the remainder too."],
      ])],
      why: `Remainder after salaries: ${$(rem)} split ${Math.round(v.p1 * 100)}/${Math.round((1 - v.p1) * 100)}. Red ${$(a)}, White ${$(b)}.`,
      note: "Partnership income: salaries & interest allowances first (even if they create a loss), then remainder by P&L ratio.",
    };
  }, (v) => v.inc - v.s1 - v.s2 !== 0),

  T("PSHIP-03", "PSHIP", "c", "Admitting a new partner", [259, 606, 819, 518, 2363], {
    cap: rg(100, 600, 10), pct_: [0.2, 0.25, 1 / 3], inv: rg(30, 300, 5), m: idx(3),
  }, (v) => {
    const k = 1000;
    const C = v.cap * k, I = v.inv * k;
    const total = C + I;
    const newCap = r0(total * v.pct_);
    const bonus = newCap - I; // negative = bonus to old partners
    const gw = r0(I / v.pct_ - total);
    const req = r0(C / (1 - v.pct_) * v.pct_);
    const [label, ans, traps] = at([
      ["New partner's capital (bonus method)", newCap, [[I, "allocate", "Under the bonus method, the new partner's capital = ownership % × total capital after the investment."], [r0(C * v.pct_), "allocate", "Include the new investment in total capital."]]],
      ["Goodwill credited to the old partners (goodwill method)", Math.max(0, gw), [[0, "account", "Under the goodwill method, the implied value of the firm creates goodwill."], [Math.abs(bonus), "account", "That's the bonus-method amount."]]],
      ["Amount the new partner must contribute for that interest with no bonus or goodwill", req, [[r0(C * v.pct_), "allocate", "The new partner's share is of total capital AFTER the contribution."], [r0(C * v.pct_ / (1 + v.pct_)), "allocate", "Old capital is (1 − %) of the new total."]]],
    ] as const, v.m);
    return {
      text: `Halden's two founders run a side partnership with total capital of ${$(C)}. They admit a new partner for a ${Math.round(v.pct_ * 100)}% interest in capital and profits${v.m === 2 ? "" : ` for an investment of ${$(I)}`}. What is the ${label.toLowerCase()}?`,
      fields: [num(label, ans, traps.map((t) => [t[0], t[1], t[2]] as [number, "allocate" | "account", string]))],
      why: v.m === 0 ? `Total ${$(total)} × ${Math.round(v.pct_ * 100)}% = ${$(newCap)} (${bonus >= 0 ? "bonus to new partner" : "bonus to old partners"} ${$(Math.abs(bonus))}).` : v.m === 1 ? `Implied value ${$(I / v.pct_)} − ${$(total)} = goodwill ${$(Math.max(0, gw))}.` : `Old capital ${$(C)} = ${Math.round((1 - v.pct_) * 100)}% → total ${$(C / (1 - v.pct_))}; new partner ${$(req)}.`,
      note: "Admission: bonus method (no new assets; capitals shifted) vs goodwill method (record implied goodwill). No bonus/goodwill: investment = % × new total.",
    };
  }, (v) => v.m !== 1 || v.inv * 1000 / v.pct_ > v.cap * 1000 + v.inv * 1000),

  T("PSHIP-04", "PSHIP", "x", "Retirements and incorporation", [773, 1114, 710, 518], { i: idx(3) }, (v) => {
    const q = at([
      ["A retiring partner is paid more than her capital balance, and the remaining partners' capital accounts decrease. Which method?", "The bonus method only", [["The goodwill method only", "account", "Goodwill would increase capital, not reduce it."], ["Both methods", "account", "Only the bonus method shifts the excess to remaining partners."], ["Neither", "account", "That's the bonus method."]]],
      ["Under the bonus method, a payment to a retiring partner above her capital balance is", "Charged to the remaining partners' capital accounts by their P&L ratio", [["Recorded as goodwill", "account", "That's the goodwill method."], ["Expensed", "account", "Not an expense."], ["Charged only to the largest partner", "allocate", "By the P&L ratio."]]],
      ["A partnership incorporates. Net assets at fair value are $110,000 and the corporation issues $5,000 par of stock. APIC?", "$105,000", [["$110,000", "allocate", "Par goes to common stock."], ["$0", "account", "The excess over par is APIC."], ["Based on book values", "carrying", "Use fair values."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Bonus method moves capital between partners without new assets; goodwill method records implied goodwill. Incorporation: FV of net assets, par to CS, rest to APIC.",
      note: "Bonus = capital shifts; goodwill = new asset. Excess paid to retiring partner (bonus) comes from remaining partners by P&L ratio.",
    };
  }),

  T("PSHIP-05", "PSHIP", "c", "Partnership liquidation with a partner loan", [821, 886], {
    a: rg(100, 400, 5), b: rg(50, 300, 5), loss: rg(20, 200, 5), pa: [0.5, 0.6, 0.7], loan: rg(0, 40, 5),
  }, (v) => {
    const k = 1000;
    const aCap = v.a * k - r0(v.loss * k * v.pa);
    const ans = aCap;
    return {
      text: `Alfa and Beda (P&L ${Math.round(v.pa * 100)}/${Math.round((1 - v.pa) * 100)}) liquidate. Capital: Alfa ${$(v.a * k)}, Beda ${$(v.b * k)}${v.loan ? `; Beda also owes the partnership ${$(v.loan * k)}` : ""}. Noncash assets are sold at a loss of ${$(v.loss * k)}. After the loss (and before any distribution), what is Alfa's capital?`,
      fields: [num("Alfa's capital", ans, [
        [v.a * k - r0(v.loss * k * (1 - v.pa)), "allocate", "Share the loss by the P&L ratio."],
        [v.a * k, "timing", "Allocate the loss on sale first."],
      ])],
      why: `Alfa's share of loss ${Math.round(v.pa * 100)}% × ${$(v.loss * k)} = ${$(v.loss * k * v.pa)}; ${$(v.a * k)} − that = ${$(ans)}.${v.loan ? " Beda's loan from the partnership is offset against Beda's capital (right of offset)." : ""}`,
      note: "Liquidation: sell assets → allocate gains/losses by P&L ratio → pay creditors → offset partner loans → distribute capital.",
    };
  }, (v) => v.a * 1000 > v.loss * 1000 * v.pa),
];
