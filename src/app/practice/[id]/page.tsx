import { EVENTS } from "@/lib/catalog";
import { PracticeClient } from "./PracticeClient";

export const metadata = { title: "Practice" };

export function generateStaticParams() {
  return EVENTS.map((e) => ({ id: e.id }));
}

export default async function PracticePage({ params }: PageProps<"/practice/[id]">) {
  const { id } = await params;
  return <PracticeClient id={id} />;
}
