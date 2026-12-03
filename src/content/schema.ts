import { z } from "zod";

/**
 * Frontmatter schemas for everything under /content.
 * Validation runs at build time; a bad field fails `next build` with the
 * offending file and field named (see src/lib/content.ts).
 *
 * Every object is strict: an unknown key (a typo like `featurd: true`) fails
 * the build instead of being silently dropped.
 */

const yearMonth = z
  .string()
  .regex(/^\d{4}-\d{2}$/, "expected YYYY-MM (e.g. 2025-09)");

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "expected YYYY-MM-DD");

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "expected kebab-case slug");

// content/site.mdx, singleton. Body: research-interest statement (MDX).
export const siteSchema = z.strictObject({
  name: z.string().min(1),
  // Small-caps identity line above the name (degree · affiliation).
  eyebrow: z.string().min(1).optional(),
  // One-line availability signal (e.g. "Seeking PhD positions, Fall 20XX").
  availability: z.string().min(1).optional(),
  tagline: z.string().min(1),
  // Sitewide meta description (home page, default for every route, and the
  // web manifest, which prefixes the name).
  description: z.string().min(1),
  // schema.org Person.knowsAbout on the home page.
  knowsAbout: z.array(z.string().min(1)).min(1),
  email: z.email(),
  location: z.string().min(1),
  links: z.strictObject({
    github: z.url(),
    linkedin: z.url(),
    scholar: z.url().optional(),
    orcid: z.url().optional(),
  }),
  cvPdf: z.string().startsWith("/", "path under /public, e.g. /cv/file.pdf"),
});
export type Site = z.infer<typeof siteSchema>;

// content/research/*.mdx, body: the deep write-up (MDX).
export const researchThreadSchema = z.strictObject({
  title: z.string().min(1),
  slug,
  role: z.string().min(1),
  org: z.string().min(1),
  // Faculty advisor, as named on the resume. Rendered as an "Advisor" row on
  // the detail page; faculty readers look for it.
  advisor: z.string().min(1).optional(),
  // The thread's standing (e.g. "Senior thesis"), shown as the card eyebrow
  // on /research. Falls back to "Research" when unset.
  standing: z.string().min(1).optional(),
  period: z.strictObject({
    start: yearMonth,
    end: z.union([yearMonth, z.literal("present")]),
  }),
  summary: z.string().min(1),
  methods: z.array(z.string().min(1)).min(1),
  order: z.number().int().nonnegative(),
  featured: z.boolean(),
});
export type ResearchThread = z.infer<typeof researchThreadSchema>;

// content/publications/*.mdx, frontmatter only.
export const publicationSchema = z.strictObject({
  authors: z.array(z.string().min(1)).min(1),
  title: z.string().min(1),
  venue: z.string().min(1),
  year: z.number().int(),
  // First day of the meeting or the presentation date. Sorts the list
  // (newest first), dates the ScholarlyArticle JSON-LD, and drives the
  // warn-only stale-status check in scripts/check-facts.mjs.
  date: isoDate.optional(),
  type: z.enum(["poster", "paper", "abstract", "talk"]),
  status: z.enum(["accepted", "presented", "published", "in-review"]),
  // Link to the abstract (meeting program or ADS); the title links to it.
  href: z.url().optional(),
  // The meeting's abstract or session number (e.g. "309.06", "P11C-3618"),
  // rendered after the venue as "Abstract <id>."
  abstractId: z.string().min(1).optional(),
});
export type Publication = z.infer<typeof publicationSchema>;

// content/projects/*.mdx, body required for flagship tier (deep write-up,
// rendered at /projects/[slug]); optional short paragraphs otherwise.
export const projectSchema = z
  .strictObject({
    title: z.string().min(1),
    slug,
    role: z.string().min(1).optional(), // mainly for leadership entries
    // Supervisor for professional work, as named on the resume. Rendered as a
    // "Supervisor" row on the detail page.
    supervisor: z.string().min(1).optional(),
    period: z.strictObject({
      start: yearMonth,
      end: z.union([yearMonth, z.literal("present")]).optional(),
    }),
    summary: z.string().min(1),
    stack: z.array(z.string().min(1)).default([]),
    award: z.string().min(1).optional(),
    context: z.string().min(1).optional(), // e.g. "Built at a hackathon"
    links: z
      .strictObject({
        github: z.url().optional(),
        demo: z.url().optional(),
        // Public account for an organization, used by leadership entries. Its
        // own field rather than reusing `demo`, which renders as "Live site"
        // and would mislabel a social account.
        instagram: z.url().optional(),
      })
      .optional(),
    tier: z.enum(["flagship", "project", "leadership"]),
    order: z.number().int().nonnegative(),
    featured: z.boolean(),
    // Opt a project into its own page at /projects/<slug>. Flagship work always
    // has one; every other project gets one as soon as its body is worth the
    // click. Left false while the body is still a couple of sentences, because
    // a page that says less than the card is worse than no link at all. Set it
    // in the same change that writes the real body.
    detail: z.boolean().default(false),
    // Where the work came from. /projects groups the cards by this, so it is
    // the field that decides which section a project appears under. Only
    // meaningful for tier "project": flagship work renders in its own block
    // above the groups, and leadership entries render as rows on /leadership.
    origin: z
      .enum(["course", "hackathon", "independent", "professional"])
      .optional(),
  })
  .refine((p) => p.tier !== "project" || p.origin !== undefined, {
    // Without this the failure is silent and nasty: a project missing an origin
    // matches no group on /projects and simply does not render, with nothing
    // anywhere saying so. Fail the build instead.
    path: ["origin"],
    message:
      'tier "project" requires an origin ("course", "hackathon", "independent" ' +
      'or "professional"), because /projects groups cards by it and an ' +
      "unmatched project renders in no section at all",
  });
export type Project = z.infer<typeof projectSchema>;

// content/cv.mdx, singleton. Body: the HTML CV facts (education, summary).
export const cvSchema = z.strictObject({
  // YYYY-MM, not free text: the page runs it through formatMonthLong, and a
  // string Date cannot parse renders a literal "Invalid Date" on the page.
  updated: yearMonth.optional(),
});
export type Cv = z.infer<typeof cvSchema>;

// content/news/*.md, one item per file, sorted by date desc. The body
// (optional) is the story shown on the item's own page at /news/[slug];
// href points at related work and renders there as a "Related" link.
export const newsItemSchema = z.strictObject({
  date: isoDate,
  slug,
  text: z.string().min(1),
  href: z.string().min(1).optional(), // related resource: internal path or external URL
  linkLabel: z.string().min(1).optional(), // label for the related link
  // Press that covered the item. Structured rather than prose so the outlets
  // can surface on the list row and as their own block on the item page,
  // instead of hiding in a trailing sentence only click-through readers see.
  coverage: z
    .array(
      z.strictObject({
        outlet: z.string().min(1),
        href: z.url(),
      }),
    )
    .default([]),
});
export type NewsItem = z.infer<typeof newsItemSchema>;

// content/pages.mdx, singleton, frontmatter only: copy for the index pages.
const pageCopy = z.strictObject({
  title: z.string().min(1), // <title> and og:title
  heading: z.string().min(1).optional(), // visible h1 when it differs
  lead: z.string().min(1).optional(),
  description: z.string().min(1), // meta description
});
export const pagesSchema = z.strictObject({
  research: pageCopy,
  projects: pageCopy,
  leadership: pageCopy,
  news: pageCopy,
  cv: pageCopy,
});
export type Pages = z.infer<typeof pagesSchema>;
