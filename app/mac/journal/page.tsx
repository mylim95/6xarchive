import type { Metadata } from "next";
import JournalReader from "./JournalReader";
import { journalIssues } from "@/data/mac-journal";

export const metadata: Metadata = {
  title: "MAC JOURNAL — Vol. 2027 | 6XARCHIVE",
  description:
    "MAC JOURNAL monthly 10-page digital artbook combining 6XARCHIVE works, soccer culture, TCG craft, designer toys, and living objects.",
};

export default function MacJournalHomePage() {
  const latestIssue = journalIssues[0];
  return <JournalReader issue={latestIssue} />;
}
