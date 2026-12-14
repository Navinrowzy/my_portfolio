"use client";

import { useEffect } from "react";
import { scrollToSection } from "@/lib/scroll";

/** If the page is opened with a #hash, jump to that section once the loader is done, then clear the hash. */
export default function CleanUrl() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (document.body.classList.contains("is-loaded") || tries > 40) {
        clearInterval(timer);
        scrollToSection(id);
      }
    }, 150);
    return () => clearInterval(timer);
  }, []);
  return null;
}
