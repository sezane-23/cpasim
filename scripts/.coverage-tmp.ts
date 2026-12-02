import { readFileSync } from "fs";
import { TEMPLATES } from "../trial-balance/src/content/bank";
const items: [number, string, string][] = JSON.parse(readFileSync("/tmp/uncovered.json", "utf8"));
const by: Record<string, [number, string, string][]> = JSON.parse(readFileSync("/tmp/bych.json", "utf8"));
const cov = new Set(TEMPLATES.flatMap((t) => t.src ?? []));
const valid = new Set(items.map((i) => i[0]));
const stray = [...cov].filter((n) => !valid.has(n) && n > 186);
console.log(`covered ${[...cov].filter((n) => valid.has(n)).length}/${items.length}; stray refs: ${stray.join(",")}`);
const ch = process.argv[2];
for (const [c, xs] of Object.entries(by)) {
  const left = xs.filter((x) => !cov.has(x[0]));
  console.log(`${c}: ${left.length} left of ${xs.length}`);
  if (c === ch) for (const x of left) console.log("  ", x[0], x[2].slice(0, 150));
}
