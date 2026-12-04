"use client";

// The CV's inline PDF frame, with a fallback for browsers that have no
// inline PDF viewer. Tested on real phones (Rupak, 2026-12-03/04): iPhone
// Safari shows the frame and reports navigator.pdfViewerEnabled === true;
// Android Chrome shows an empty frame (caniuse "pdf-viewer" lists no inline
// viewer there). So the frame is swapped out only on an explicit false;
// true, or a browser too old to report (undefined), keeps the frame. The
// exported HTML always has the frame, so no-JS visitors see it as before.

import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};
const hasInlineViewer = () => navigator.pdfViewerEnabled !== false;
const assumeViewer = () => true;

export function CvViewer({ src, title }: { src: string; title: string }) {
  const inline = useSyncExternalStore(
    noSubscribe,
    hasInlineViewer,
    assumeViewer,
  );

  if (inline) {
    return (
      <iframe
        src={`${src}#toolbar=0&navpanes=0&view=Fit`}
        title={title}
        className="aspect-[612/792] w-full rounded-[2px] border-0 bg-paper-raised"
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 px-6 py-14 text-center">
      <p className="max-w-[28ch] text-ink-muted">
        This browser can&rsquo;t show the PDF inside the page.
      </p>
      <a
        href={src}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-accent px-5 py-2 font-medium text-paper transition-colors duration-(--duration-fast) hover:bg-accent-strong"
      >
        Open the CV (PDF)
      </a>
    </div>
  );
}
