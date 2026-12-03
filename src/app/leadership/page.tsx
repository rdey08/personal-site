import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { getPages, getProjects } from "@/lib/content";
import { PageHeader } from "@/components/PageHeader";
import { Section } from "@/components/Section";
import { LeadershipList } from "@/components/LeadershipList";

const copy = getPages().leadership;

export const metadata: Metadata = pageMetadata({
  title: copy.title,
  description: copy.description,
  path: "/leadership",
});

export default function LeadershipPage() {
  const leadership = getProjects().filter((p) => p.meta.tier === "leadership");

  return (
    <>
      <PageHeader title={copy.heading ?? copy.title} lead={copy.lead} />
      <Section className="py-4">
        <div className="sd-rise">
          <LeadershipList items={leadership} />
        </div>
      </Section>
    </>
  );
}
