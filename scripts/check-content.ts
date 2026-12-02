/* Sanity-check every bank template across many visits: run with `npm run check:content` */
import { TEMPLATES } from "../src/content/bank";
import { ACCOUNTS, CHAPTERS } from "../src/lib/catalog";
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
const covered = new Set(TEMPLATES.flatMap((t) => t.src ?? []));
console.log(`${TEMPLATES.length} templates, ${covered.size} screened items covered, ${bad} problems`);
process.exit(bad ? 1 : 0);
