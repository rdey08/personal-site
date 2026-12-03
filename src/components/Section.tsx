// Server component. Consistent horizontal frame + vertical rhythm for page
// sections. Scroll motion is owned by SiteAnimations (GSAP) and the .sd-*
// classes in globals.css, not by a wrapper component.

import type { ReactNode } from "react";

export function Section({
  children,
  as: Tag = "section",
  className = "",
  id,
}: {
  children: ReactNode;
  as?: "section" | "div" | "article";
  className?: string;
  id?: string;
}) {
  return (
    <Tag
      id={id}
      className={`mx-auto max-w-4xl px-6 lg:max-w-5xl lg:px-8 ${className}`}
    >
      {children}
    </Tag>
  );
}
