"use client";

import { useMemo } from "react";
import DOMPurify from "dompurify";
import { cn } from "@/lib/utils";

/** How headings, lists and paragraphs look, in the editor and on the page (app/globals.css). */
export const RICH_TEXT = "rich-text";

/** Text a recruiter wrote in the editor. It reaches everybody, so only harmless tags get through. */
export function RichText({ html, className }: { html: string; className?: string }) {
  const clean = useMemo(
    () => (DOMPurify.isSupported ? DOMPurify.sanitize(html, { USE_PROFILES: { html: true } }) : ""),
    [html]
  );

  return (
    <div className={cn(RICH_TEXT, className)} dangerouslySetInnerHTML={{ __html: clean }} />
  );
}
