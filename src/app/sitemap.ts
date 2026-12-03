import type { MetadataRoute } from "next";
import {
  getCv,
  getLeadershipWithPages,
  getNews,
  getProjectsWithPages,
  getResearchThreads,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// lastModified only where the content carries a true date. It used to be
// the build date on most URLs, which told crawlers every page changed on
// every deploy, so they learn to ignore the field. Pages with no honest
// date (the section and detail pages, whose frontmatter has periods but no
// edit date) now leave it out rather than guess.
export default function sitemap(): MetadataRoute.Sitemap {
  const news = getNews();
  const noon = (iso: string) => new Date(`${iso}T12:00:00Z`);
  // Newest item's date stands in for the pages that change when news does.
  const latestNews = news.length ? noon(news[0].meta.date) : undefined;
  // The month the CV PDF was last regenerated (content/cv.mdx).
  const cvUpdated = getCv().meta.updated;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}`, lastModified: latestNews },
    { url: `${SITE_URL}/research` },
    { url: `${SITE_URL}/projects` },
    { url: `${SITE_URL}/leadership` },
    { url: `${SITE_URL}/news`, lastModified: latestNews },
    {
      url: `${SITE_URL}/cv`,
      lastModified: cvUpdated ? noon(`${cvUpdated}-01`) : undefined,
    },
  ];

  const research: MetadataRoute.Sitemap = getResearchThreads().map((t) => ({
    url: `${SITE_URL}/research/${t.meta.slug}`,
  }));

  const projectPages: MetadataRoute.Sitemap = getProjectsWithPages().map(
    (p) => ({ url: `${SITE_URL}/projects/${p.meta.slug}` }),
  );

  const leadershipPages: MetadataRoute.Sitemap = getLeadershipWithPages().map(
    (p) => ({ url: `${SITE_URL}/leadership/${p.meta.slug}` }),
  );

  // News permalinks carry their true publication date.
  const newsRoutes: MetadataRoute.Sitemap = news.map((n) => ({
    url: `${SITE_URL}/news/${n.meta.slug}`,
    lastModified: noon(n.meta.date),
  }));

  return [
    ...staticRoutes,
    ...research,
    ...projectPages,
    ...leadershipPages,
    ...newsRoutes,
  ];
}
