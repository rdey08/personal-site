import { getSite } from "@/lib/content";
import type { Publication } from "@/content/schema";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import { JsonLd } from "./JsonLd";

// schema.org ItemList of ScholarlyArticle for /research#publications, so the
// citations are machine-readable: ordered authors (Rupak linked to this site
// and ORCID), the meeting as a PublicationEvent on its session date, the
// abstract number and the abstract's own page.

/** "Neakrase, L. D. V." -> "L. D. V. Neakrase" (schema.org reads names as written). */
function displayName(author: string): string {
  const [surname, given] = author.split(/,\s*/, 2);
  return given ? `${given} ${surname}` : author;
}

export function PublicationsJsonLd({
  publications,
  authorSurname = "Dey",
}: {
  publications: { meta: Publication }[];
  authorSurname?: string;
}) {
  if (publications.length === 0) return null;
  const site = getSite().meta;
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Publications & Presentations",
    url: absoluteUrl("/research#publications"),
    itemListElement: publications.map(({ meta }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "ScholarlyArticle",
        headline: meta.title,
        name: meta.title,
        genre: meta.type,
        creativeWorkStatus: meta.status,
        // The abstract's year, not the session date: an accepted poster's
        // session can still be ahead, and a future datePublished reads wrong.
        datePublished: String(meta.year),
        ...(meta.abstractId ? { identifier: meta.abstractId } : {}),
        ...(meta.href ? { url: meta.href } : {}),
        author: meta.authors.map((a) =>
          a.startsWith(`${authorSurname},`)
            ? {
                "@type": "Person",
                name: site.name,
                url: SITE_URL,
                ...(site.links.orcid ? { sameAs: site.links.orcid } : {}),
              }
            : { "@type": "Person", name: displayName(a) },
        ),
        publication: {
          "@type": "PublicationEvent",
          name: meta.venue,
          ...(meta.date ? { startDate: meta.date } : {}),
        },
      },
    })),
  };
  return <JsonLd data={data} />;
}
