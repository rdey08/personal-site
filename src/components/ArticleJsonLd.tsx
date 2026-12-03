import { getSite } from "@/lib/content";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import { JsonLd } from "./JsonLd";

// schema.org TechArticle + BreadcrumbList for the flagship write-ups, so
// search engines understand both the article and where it sits in the site.
// datePublished is the period start (the same date og:published_time
// carries) and image is the route's own generated OG card, the two fields
// Google recommends for articles.
export function ArticleJsonLd({
  title,
  description,
  path,
  datePublished,
  sectionName,
  sectionPath,
}: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
  sectionName: string;
  sectionPath: string;
}) {
  const site = getSite().meta;
  const url = absoluteUrl(path);
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: title,
        description,
        url,
        mainEntityOfPage: url,
        datePublished,
        image: `${url}/opengraph-image`,
        author: {
          "@type": "Person",
          name: site.name,
          url: SITE_URL,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: sectionName,
            item: absoluteUrl(sectionPath),
          },
          { "@type": "ListItem", position: 3, name: title },
        ],
      },
    ],
  };
  return <JsonLd data={data} />;
}
