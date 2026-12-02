"use client";

import Link from "next/link";
import { useState } from "react";
import { EventPlayer } from "@/components/EventPlayer";
import { eventFor } from "@/lib/catalog";

/** Practice any event from the bank. Nothing here touches progress, findings or the ledger. */
export function PracticeClient({ id }: { id: string }) {
  const [visit, setVisit] = useState(1000);
  const ev = eventFor(decodeURIComponent(id), visit);
  if (!ev) return <div className="card p-6">No event with id {id}. <Link className="underline" href="/bank">Back to the bank</Link></div>;
  return (
    <div className="flex flex-col gap-4">
      <div className="card flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-[14px]">
        <span><strong>Practice mode.</strong> <span className="text-muted">Answers here don&apos;t count toward progress or findings.</span></span>
        <div className="flex gap-2">
          {ev.variable && <button className="btn btn-ghost h-9" onClick={() => setVisit((x) => x + 1)}>{ev.type === "choice" ? "Another version" : "New numbers"}</button>}
          <Link href="/bank" className="btn btn-ghost h-9">Back to the bank</Link>
        </div>
      </div>
      <EventPlayer key={`${ev.id}#${visit}`} ev={ev} mode="first" practice onDone={ev.variable ? () => setVisit((x) => x + 1) : undefined} doneLabel={ev.type === "choice" ? "Another version" : "Try new numbers"} />
    </div>
  );
}
