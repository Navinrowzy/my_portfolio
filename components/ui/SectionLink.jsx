"use client";

import { scrollToSection } from "@/lib/scroll";

/**
 * In-page link that scrolls to a section without putting "#section" in the URL.
 * The href stays as a fallback (right-click, no JavaScript).
 */
export default function SectionLink({ to, onNavigate, children, ...rest }) {
  return (
    <a
      href={`#${to}`}
      onClick={(e) => {
        e.preventDefault();
        scrollToSection(to);
        onNavigate?.();
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
