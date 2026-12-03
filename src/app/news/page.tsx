import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { getNews, getPages } from "@/lib/content";
import { PageHeader } from "@/components/PageHeader";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { NewsList } from "@/components/NewsList";

const copy = getPages().news;

export const metadata: Metadata = pageMetadata({
  title: copy.title,
  description: copy.description,
  path: "/news",
});

export default function NewsPage() {
  const news = getNews();

  // Group by year, newest first (getNews is already date-desc).
  const byYear = new Map<string, typeof news>();
  for (const item of news) {
    const year = item.meta.date.slice(0, 4);
    const bucket = byYear.get(year);
    if (bucket) bucket.push(item);
    else byYear.set(year, [item]);
  }

  return (
    <>
      <PageHeader title={copy.heading ?? copy.title} lead={copy.lead} />
      {[...byYear.entries()].map(([year, items]) => (
        <Section key={year} className="py-6">
          <SectionHeading title={year} />
          <div className="sd-rise">
            <NewsList items={items} />
          </div>
        </Section>
      ))}
    </>
  );
}
