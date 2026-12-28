import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JournalReader from "../JournalReader";
import { getIssueBySlug, journalIssues } from "@/data/mac-journal";

export function generateStaticParams() {
  return journalIssues.map((item) => ({ issue: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ issue: string }>;
}): Promise<Metadata> {
  const { issue: slug } = await params;
  const issue = getIssueBySlug(slug);
  if (!issue) {
    return { title: "Issue Not Found | MAC JOURNAL" };
  }
  return {
    title: `${issue.issueNumber} — ${issue.title} ${issue.titleAccent} | MAC JOURNAL`,
    description: issue.subtitle,
  };
}

export default async function MacJournalIssuePage({
  params,
}: {
  params: Promise<{ issue: string }>;
}) {
  const { issue: slug } = await params;
  const issue = getIssueBySlug(slug);
  if (!issue) {
    notFound();
  }
  return <JournalReader issue={issue} />;
}
