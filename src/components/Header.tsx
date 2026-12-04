// Server shell. Sticky header on solid paper. Client islands: NavLinks (active route),
// ThemeToggle, MobileNav, CommandMenu (data built here, server-side).

import Link from "next/link";
import {
  getLeadershipWithPages,
  getNews,
  getProjectsWithPages,
  getResearchThreads,
  getSite,
} from "@/lib/content";
import { NAV_LINKS } from "@/lib/nav";
import { NavLinks } from "./NavLinks";
import { MobileNav } from "./MobileNav";
import { ThemeToggle } from "./ThemeToggle";
import { CommandMenu, type Command } from "./CommandMenu";

function buildCommands(): Command[] {
  const site = getSite().meta;
  return [
    { group: "Navigate", label: "Home", href: "/" },
    ...NAV_LINKS.map((l) => ({
      group: "Navigate",
      label: l.label,
      href: l.href,
    })),
    ...getResearchThreads().map((t) => ({
      group: "Work",
      label: t.meta.title,
      href: `/research/${t.meta.slug}`,
    })),
    // Every project that has a page, not just the flagship. This filtered on
    // tier === "flagship" back when ELSA was the only write-up that existed,
    // and never grew with the content: by the time there were six project
    // pages the palette could still only reach one of them. Deriving from the
    // same helper the route and the sitemap use means it cannot drift again.
    ...getProjectsWithPages().map((p) => ({
      group: "Work",
      label: p.meta.title,
      href: `/projects/${p.meta.slug}`,
    })),
    ...getLeadershipWithPages().map((p) => ({
      group: "Work",
      label: p.meta.title,
      href: `/leadership/${p.meta.slug}`,
    })),
    ...getNews().map((n) => ({
      group: "News",
      label: n.meta.text,
      href: `/news/${n.meta.slug}`,
    })),
    // Email is deliberately absent: it is entity-obfuscated in the DOM
    // (PLAN §2.5) and would ship as plain text in client props here.
    { group: "Links", label: "GitHub", href: site.links.github },
    { group: "Links", label: "LinkedIn", href: site.links.linkedin },
    { group: "Links", label: "RSS feed", href: "/feed.xml" },
  ];
}

export function Header() {
  return (
    // On short landscape screens (a phone turned sideways, about 390px tall)
    // the sticky header plus a pinned section label covered over a fifth of
    // the screen, so there it scrolls away with the page. relative, not
    // static: the mobile menu panel is positioned from the header.
    // Solid paper, no backdrop blur: Safari 26+ colours the strip behind
    // the iPhone status bar from a sticky element at the top edge, but any
    // backdrop-filter stops it sampling (WebKit source, as documented by
    // github.com/andesco/safari-color-tinting), and the page then showed
    // scrolling above the header (Rupak's iPhone, 2026-12-04).
    <header className="sticky top-0 z-40 border-b [@media(max-height:500px)]:relative border-line bg-paper">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4 lg:max-w-5xl lg:px-8">
        {/* Touch targets (WCAG 2.5.5, Apple 44pt): the wordmark gets a 44px
            tall hit area via padding cancelled by negative margin, and the
            icon buttons a 44px ::after hit area around their 36px face, so
            nothing moves or looks different. gap-2 (was gap-1) keeps the two
            44px areas from overlapping. */}
        <Link
          href="/"
          className="-my-2 py-2 font-serif text-lg font-medium tracking-tight text-ink-strong transition-colors duration-(--duration-fast) hover:text-accent"
        >
          Rupak Dey
        </Link>

        <div className="flex items-center gap-1">
          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 sm:flex"
          >
            <NavLinks />
          </nav>
          <div className="ml-3 flex items-center gap-2">
            <CommandMenu commands={buildCommands()} />
            <ThemeToggle />
            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  );
}
