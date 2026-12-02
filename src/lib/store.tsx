"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DAY, isDue, newCard, review } from "./schedule";
import type { Finding, HaldenEvent, JELine, SaveState, TrapKind } from "./types";

const KEY = "trial-balance:save:v2";
export const DAILY_GOAL_MIN = 30;
const IDLE_MS = 5 * 60_000;

export const blankSave = (created = 0): SaveState => ({
  v: 2, created, offsetDays: 0, results: {}, cards: {}, findings: [], je: [], traps: [], seconds: {}, seq: { je: 0, af: 0 },
});

export const dateKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Outcome of submitting an event. `mode` says where it came from. */
export type Mode = "first" | "fix" | "review";

interface Store {
  ready: boolean;
  s: SaveState;
  now: number;
  record: (ev: HaldenEvent, mode: Mode, ok: boolean, kind?: TrapKind, lines?: JELine[]) => void;
  openFindings: Finding[];
  dueReviews: string[];
  auditRisk: number;
  todayMin: number;
  weekMin: number;
  skipDays: (n: number) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<SaveState>(blankSave);
  const [ready, setReady] = useState(false);
  // 0 until mounted, so nothing time-based is evaluated during prerender
  const [wall, setWall] = useState(0);
  const lastActive = useRef(0);

  // load
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydrate from localStorage
      setS(raw ? { ...blankSave(Date.now()), ...JSON.parse(raw) } : blankSave(Date.now()));
    } catch { setS(blankSave(Date.now())); /* corrupt save: start fresh */ }
    setWall(Date.now());
    setReady(true);
  }, []);

  // persist
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full or blocked */ }
  }, [s, ready]);

  // study timer: count seconds while the tab is visible and there was input in the last 5 minutes
  useEffect(() => {
    lastActive.current = Date.now();
    const mark = () => { lastActive.current = Date.now(); };
    const evs = ["pointerdown", "keydown", "scroll", "pointermove"] as const;
    evs.forEach((e) => window.addEventListener(e, mark, { passive: true }));
    const id = window.setInterval(() => {
      setWall(Date.now());
      if (document.visibilityState !== "visible" || Date.now() - lastActive.current > IDLE_MS) return;
      setS((p) => {
        const k = dateKey(Date.now());
        return { ...p, seconds: { ...p.seconds, [k]: (p.seconds[k] ?? 0) + 15 } };
      });
    }, 15_000);
    return () => { evs.forEach((e) => window.removeEventListener(e, mark)); window.clearInterval(id); };
  }, []);

  const now = wall + s.offsetDays * DAY;

  const record = useCallback<Store["record"]>((ev, mode, ok, kind, lines) => {
    setS((p) => {
      const at = Date.now() + p.offsetDays * DAY;
      const n: SaveState = { ...p, results: { ...p.results }, cards: { ...p.cards }, findings: [...p.findings], je: [...p.je], traps: [...p.traps], seq: { ...p.seq } };
      if (!ok && kind && kind !== "shown") n.traps.push({ at, kind });

      const open = n.findings.find((f) => f.eid === ev.id && !f.closedAt);
      if (mode === "first") {
        n.results[ev.id] = ok ? "clean" : "finding";
        if (ok) n.cards[ev.id] = newCard(ev.id, at, true);
      } else if (mode === "review") {
        const c = n.cards[ev.id];
        if (ok && c) n.cards[ev.id] = review(c, at, true);
      } else if (mode === "fix" && ok) {
        if (open) n.findings = n.findings.map((f) => (f === open ? { ...f, closedAt: at } : f));
        const c = n.cards[ev.id];
        n.cards[ev.id] = c ? review(c, at, false) : newCard(ev.id, at, false);
      }
      if (!ok && !open && mode !== "fix") {
        n.seq.af += 1;
        n.findings.push({ id: `AF-${String(n.seq.af).padStart(3, "0")}`, eid: ev.id, kind: kind ?? "amount", openedAt: at });
        // a miss on review pulls the card out of the cycle until the finding is fixed
        if (mode === "review" && n.cards[ev.id]) n.cards[ev.id] = { ...n.cards[ev.id], due: Number.MAX_SAFE_INTEGER };
      }
      if (ok && lines && mode === "first") {
        n.seq.je += 1;
        n.je.push({ id: `JE-${String(n.seq.je).padStart(4, "0")}`, eid: ev.id, at, lines, memo: ev.title });
      }
      return n;
    });
  }, []);

  const value = useMemo<Store>(() => {
    const openFindings = s.findings.filter((f) => !f.closedAt);
    const openIds = new Set(openFindings.map((f) => f.eid));
    const dueReviews = Object.values(s.cards).filter((c) => isDue(c, now) && !openIds.has(c.eid)).map((c) => c.eid);
    const auditRisk = Math.min(100, openFindings.length * 6 + dueReviews.length * 3);
    const todayMin = Math.floor((s.seconds[dateKey(wall)] ?? 0) / 60);
    let wk = 0;
    for (let i = 0; i < 7; i++) wk += s.seconds[dateKey(wall - i * DAY)] ?? 0;
    return {
      ready, s, now, record, openFindings, dueReviews, auditRisk, todayMin, weekMin: Math.floor(wk / 60),
      skipDays: (d) => setS((p) => ({ ...p, offsetDays: p.offsetDays + d })),
      reset: () => setS(blankSave(Date.now())),
    };
  }, [s, ready, now, wall, record]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}
