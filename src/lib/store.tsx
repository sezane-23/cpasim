"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DAY, newCard, newShakyCard, review, shaky } from "./schedule";
import { REVIEW_CAP, dateKey, dueReviewIds, emptyDay, makeTargets, type PlanTargets } from "./plan";
import type { Finding, HaldenEvent, JELine, PostedJE, SaveState, TrapKind } from "./types";

const KEY = "trial-balance:save:v2";
const IDLE_MS = 5 * 60_000;

export { DAILY_GOAL_MIN } from "./plan";
export { dateKey } from "./plan";

export const blankSave = (created = 0): SaveState => ({
  v: 3, created, offsetDays: 0, results: {}, cards: {}, findings: [], je: [], traps: [], seconds: {},
  visits: {}, daily: {}, seq: { je: 0, af: 0 },
});

/** Where an attempt came from. */
export type Mode = "first" | "fix" | "review";

export interface RecordResult { posted?: PostedJE }

interface Store {
  ready: boolean;
  s: SaveState;
  now: number;
  /** Log the outcome of one presentation of an event. */
  /** `sure`: the confidence call made before answering (undefined for Show me). */
  record: (ev: HaldenEvent, mode: Mode, ok: boolean, kind?: TrapKind, lines?: JELine[], sure?: boolean) => void;
  openFindings: Finding[];
  dueReviews: string[];
  auditRisk: number;
  todayMin: number;
  weekMin: number;
  targets: PlanTargets;
  addFresh: (n: number) => void;
  skipDays: (n: number) => void;
  /** Switch between learn-all (inbox, everything open) and paced learning. Replans today. */
  setMode: (m: "learn" | "all") => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

type Save = SaveState & { targets?: PlanTargets };

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<Save>(blankSave);
  const [ready, setReady] = useState(false);
  // 0 until mounted, so nothing time-based is evaluated during prerender
  const [wall, setWall] = useState(0);
  const lastActive = useRef(0);

  useEffect(() => {
    let next: Save;
    try {
      const raw = localStorage.getItem(KEY);
      next = raw ? { ...blankSave(Date.now()), ...JSON.parse(raw), v: 3 } : blankSave(Date.now());
    } catch { next = blankSave(Date.now()); /* corrupt save: start fresh */ }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydrate from localStorage
    setS(next);
    setWall(Date.now());
    setReady(true);
  }, []);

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
  const today = dateKey(now);

  // freeze today's targets the first time today is planned
  useEffect(() => {
    if (!ready || s.targets?.day === today) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- daily rollover
    setS((p) => (p.targets?.day === today ? p : { ...p, targets: makeTargets(p, now) }));
  }, [ready, today, s.targets?.day, now]);

  const record = useCallback<Store["record"]>((ev, mode, ok, kind, lines, sure) => {
    setS((p) => {
      const at = Date.now() + p.offsetDays * DAY;
      const day = dateKey(at);
      const n: Save = {
        ...p, results: { ...p.results }, cards: { ...p.cards }, findings: [...p.findings], je: [...p.je],
        traps: [...p.traps], seq: { ...p.seq }, visits: { ...p.visits }, daily: { ...p.daily },
      };
      const log = { ...(n.daily[day] ?? emptyDay()) };
      const open = n.findings.find((f) => f.eid === ev.id && !f.closedAt);
      const guessed = ok && sure === false;
      if (sure !== undefined) n.calls = [...(p.calls ?? []), { at, eid: ev.id, sure, ok }];

      if (!ok && kind && kind !== "shown") n.traps.push({ at, kind });

      if (mode === "fix") {
        // a fix only counts when it's answered right; a miss on a fix just logs the trap
        if (ok) {
          if (open) n.findings = n.findings.map((f) => (f === open ? { ...f, closedAt: at } : f));
          const c = n.cards[ev.id];
          n.cards[ev.id] = c ? review(c, at, false) : newCard(ev.id, at, false);
          log.fixes += 1; log.clean += 1;
          n.visits[ev.id] = (n.visits[ev.id] ?? 0) + 1;
        } else {
          // missed again: it goes back in the drawer and comes up again tomorrow
          log.misses += 1;
          if (open) n.findings = n.findings.map((f) => (f === open ? { ...f, openedAt: at, kind: kind ?? f.kind, blind: f.blind || !!sure } : f));
        }
      } else {
        n.visits[ev.id] = (n.visits[ev.id] ?? 0) + 1;
        if (mode === "first") {
          n.results[ev.id] = ok ? "clean" : "finding";
          if (ok) n.cards[ev.id] = guessed ? newShakyCard(ev.id, at) : newCard(ev.id, at, true);
          log.fresh += 1;
        } else {
          const c = n.cards[ev.id];
          if (ok && c) n.cards[ev.id] = guessed ? shaky(c, at) : review(c, at, true);
          log.reviews += 1;
        }
        if (ok) log.clean += 1;
        else {
          log.misses += 1;
          if (!open) {
            n.seq.af += 1;
            n.findings.push({ id: `AF-${String(n.seq.af).padStart(3, "0")}`, eid: ev.id, kind: kind ?? "amount", openedAt: at, ...(sure ? { blind: true } : {}) });
          }
          // a miss pulls the card out of the cycle until the finding is fixed
          if (n.cards[ev.id]) n.cards[ev.id] = { ...n.cards[ev.id], due: Number.MAX_SAFE_INTEGER };
        }
        if (ok && lines && mode === "first") {
          n.seq.je += 1;
          n.je.push({ id: `JE-${String(n.seq.je).padStart(4, "0")}`, eid: ev.id, at, lines, memo: ev.title, ent: ev.entity ?? "HSC" });
        }
      }
      log.items = [...(log.items ?? []), `${mode}:${ev.id}`];
      n.daily[day] = log;
      return n;
    });
  }, []);

  const value = useMemo<Store>(() => {
    const openFindings = s.findings.filter((f) => !f.closedAt);
    const dueReviews = dueReviewIds(s, now);
    // reviews beyond today's cap are scheduled for later days, so they don't count against you
    const auditRisk = Math.min(100, openFindings.length * 6 + Math.min(dueReviews.length, REVIEW_CAP) * 2);
    const todayMin = Math.floor((s.seconds[dateKey(wall)] ?? 0) / 60);
    let wk = 0;
    for (let i = 0; i < 7; i++) wk += s.seconds[dateKey(wall - i * DAY)] ?? 0;
    const targets = s.targets?.day === today ? s.targets : makeTargets(s, now);
    return {
      ready, s, now, record, openFindings, dueReviews, auditRisk, todayMin, weekMin: Math.floor(wk / 60), targets,
      addFresh: (k) => setS((p) => ({ ...p, targets: { ...(p.targets ?? targets), fresh: (p.targets?.fresh ?? targets.fresh) + k } })),
      skipDays: (d) => setS((p) => ({ ...p, offsetDays: p.offsetDays + d })),
      setMode: (m) => setS((p) => { const q = { ...p, mode: m }; return { ...q, targets: makeTargets(q, now) }; }),
      reset: () => setS(blankSave(Date.now())),
    };
  }, [s, ready, now, wall, today, record]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}
