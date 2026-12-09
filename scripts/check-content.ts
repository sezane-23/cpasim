import { brief, judge, model } from "../src/lib/junior";
import type { TrapKind } from "../src/lib/types";
/* Sanity-check every bank template across many visits: run with `npm run check:content` */
import { TEMPLATES } from "../src/content/bank";
import { ACCOUNTS, CHAPTERS, EVENTS, eventFor } from "../src/lib/catalog";
import { canon, gradeFields, gradeJE } from "../src/lib/grade";
import { instantiate } from "../src/lib/variants";

let bad = 0;
const fail = (id: string, msg: string) => { bad++; console.log(`✗ ${id}: ${msg}`); };
const ids = new Set<string>();

for (const t of TEMPLATES) {
  if (ids.has(t.id)) fail(t.id, "duplicate id");
  ids.add(t.id);
  if (!CHAPTERS[t.chapter]) fail(t.id, `unknown chapter ${t.chapter}`);
  for (let visit = 0; visit < 40; visit++) {
    const ev = instantiate(t, 1, visit);
    const blob = JSON.stringify(ev);
    if (/NaN|undefined|Infinity/.test(blob)) { fail(t.id, `bad value in visit ${visit}: ${blob.match(/.{40}(NaN|undefined|Infinity).{20}/)?.[0]}`); break; }
    if (ev.type === "entry") {
      if (!ev.key?.length) { fail(t.id, "entry without key"); break; }
      const dr = ev.key.reduce((s, l) => s + (l.dr ?? 0), 0), cr = ev.key.reduce((s, l) => s + (l.cr ?? 0), 0);
      if (Math.abs(dr - cr) > 0.5) { fail(t.id, `unbalanced key v${visit}: ${dr} vs ${cr}`); break; }
      for (const l of ev.key) if (!(l.a in ACCOUNTS) || canon(l.a) !== l.a) { fail(t.id, `account not in chart: ${l.a}`); break; }
      if (!("ok" in gradeJE(ev, ev.key) && (gradeJE(ev, ev.key) as { ok: boolean }).ok)) fail(t.id, "key doesn't grade as correct");
    } else {
      if (!ev.fields?.length) { fail(t.id, "no fields"); break; }
      const vals: Record<string, string> = {};
      for (const f of ev.fields) {
        if (f.choices) {
          const ok = f.choices.filter((c) => c.ok);
          if (ok.length !== 1) fail(t.id, "choice needs exactly one correct option");
          if (new Set(f.choices.map((c) => c.label)).size !== f.choices.length) fail(t.id, "duplicate choice labels");
          vals[f.k] = ok[0]?.label ?? "";
        } else if (f.text) vals[f.k] = f.text[0];
        else if (f.date) vals[f.k] = f.date;
        else {
          if (!Number.isFinite(f.key)) fail(t.id, "non-finite key");
          vals[f.k] = String(f.key);
          for (const tr of f.traps) if (Math.abs((tr.v ?? 0) - (f.key ?? 0)) < (f.tol ?? 1)) { fail(t.id, `trap equals answer v${visit}`); }
        }
      }
      const g = gradeFields(ev, vals);
      if (!("ok" in g) || !g.ok) { fail(t.id, `answer doesn't grade as correct v${visit}: ${JSON.stringify(g)}`); break; }
    }
  }
}
// every journal entry offers a short, relevant account list that contains the answer
for (const e0 of EVENTS) {
  if (!e0.key) continue;
  for (let visit = 0; visit < (e0.variable ? 10 : 1); visit++) {
    const e = eventFor(e0.id, visit)!;
    const opts = e.options ?? [];
    if (opts.length < 5 || opts.length > 8) fail(e.id, `account list has ${opts.length} options (want 5–8): ${opts.join(", ")}`);
    for (const lines of [e.key!, ...(e.alt ?? [])]) for (const l of lines) if (!opts.includes(l.a)) fail(e.id, `answer account missing from list: ${l.a}`);
  }
}

const covered = new Set(TEMPLATES.flatMap((t) => t.src ?? []));
// Multiple choice: every non-entry field is pick-one, with 2-6 distinct options and exactly one right.
{
  let n = 0;
  for (const e0 of EVENTS) for (const visit of e0.variable ? [0, 1, 2, 3, 4] : [0]) {
    const e = eventFor(e0.id, visit)!;
    for (const f of e.fields ?? []) {
      n++;
      if (!f.choices) { fail(e.id, `"${f.label}" isn't multiple choice`); continue; }
      if (f.choices.length < 2 || f.choices.length > 6) fail(e.id, `"${f.label}" has ${f.choices.length} options`);
      if (f.choices.filter((c) => c.ok).length !== 1) fail(e.id, `"${f.label}" needs exactly one right option`);
      if (new Set(f.choices.map((c) => c.label)).size !== f.choices.length) fail(e.id, `"${f.label}" has duplicate options`);
    }
  }
  console.log(`Multiple choice: ${n} fields checked`);
}
// Written answers: every one has readable options to fall back on, with exactly one right and each trap labeled.
{
  let n = 0;
  for (const e of EVENTS) (e.fields ?? []).forEach((f) => {
    if (!f.text) return;
    n++;
    if (!f.fallback) return fail(e.id, `written field "${f.label}" has no options`);
    if (f.fallback.filter((c) => c.ok).length !== 1) fail(e.id, `"${f.label}" options need exactly one right answer`);
    if (f.fallback.length < 2) fail(e.id, `"${f.label}" needs at least two options`);
    if (new Set(f.fallback.map((c) => c.label)).size !== f.fallback.length) fail(e.id, `"${f.label}" has duplicate options`);
    for (const t of f.traps) if (t.t && !f.fallback.some((c) => c.msg === t.msg)) fail(e.id, `trap "${t.t}" has no option label`);
  });
  console.log(`Written answers: ${n} fields, all with options`);
}
// Group: every dealing lands on an entity's books; Brightwater rewrites leave no stray "Halden" as the actor.
{
  const by: Record<string, number> = {};
  for (const e of EVENTS) {
    by[e.entity ?? "?"] = (by[e.entity ?? "?"] ?? 0) + 1;
    if (!e.entity) fail(e.id, "no entity");
    if (e.entity === "BWT" && /\bHalden\b(?!'s subsidiary| Supply)/.test(e.text) && !/Brightwater Tools \(Halden/.test(e.text)) fail(e.id, "Brightwater dealing still names Halden as the actor");
  }
  console.log("Group:", Object.entries(by).map(([k, v]) => `${k} ${v}`).join(", "));
}
// Fix the junior: the controller's version must pass its own check; vague replies must not.
{
  let briefs = 0, named = 0, vaguePass = 0;
  const vague = "I think you need to look at the numbers again more carefully.";
  for (const e0 of EVENTS) {
    const e = eventFor(e0.id, 1)!;
    const misses: [string | null, TrapKind][] = [[null, "shown"]];
    for (const f of e.fields ?? []) { for (const t of f.traps) misses.push([t.msg, t.kind]); for (const c of f.choices ?? []) if (!c.ok) misses.push([c.msg ?? null, c.kind ?? "account"]); }
    for (const t of e.traps ?? []) misses.push([t.msg, t.kind]);
    for (const m of Object.values(e.wrongAcct ?? {})) misses.push([m, "account"]);
    for (const [msg, kind] of misses) {
      const b = brief(msg, kind, e.note, e.why);
      briefs++; if (b.need.length) named++;
      if (!judge(model(msg, e.note, e.why), b).ok) fail(e.id, `controller's version fails its own check (${msg ?? "shown"})`);
      if (judge(vague, b).ok) vaguePass++;
    }
  }
  console.log(`Fix the junior: ${briefs} mistakes, ${named} checked for a named idea, ${vaguePass} let a vague reply through`);
}
console.log(`${TEMPLATES.length} templates, ${covered.size} screened items covered, ${bad} problems`);
process.exit(bad ? 1 : 0);
