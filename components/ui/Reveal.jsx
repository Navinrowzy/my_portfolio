"use client";

import { useEffect, useRef, useState } from "react";

/** Shimmering placeholder shown while a block "loads" on scroll. */
function SkeletonOverlay({ kind }) {
  if (kind === "avatar") {
    return <div className="sk-overlay sk-avatar" aria-hidden="true"><span className="sk-circle" /></div>;
  }
  if (kind === "text") {
    return (
      <div className="sk-overlay sk-text" aria-hidden="true">
        <span className="sk-line" style={{ width: "96%" }} />
        <span className="sk-line" style={{ width: "88%" }} />
        <span className="sk-line" style={{ width: "92%" }} />
        <span className="sk-line" style={{ width: "60%" }} />
      </div>
    );
  }
  return (
    <div className="sk-overlay sk-card" aria-hidden="true">
      <span className="sk-box" />
      <span className="sk-line" style={{ width: "56%" }} />
      <span className="sk-line" style={{ width: "92%" }} />
      <span className="sk-line" style={{ width: "78%" }} />
      <div className="sk-pills">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

/**
 * Scroll reveal. variant: up | left | right | zoom.
 * skeleton: false | "card" | "text" | "avatar" - shows a shimmer skeleton when the
 * block scrolls into view, then swaps to the real content.
 */
export default function Reveal({
  children,
  delay = 0,
  className = "",
  variant = "up",
  skeleton = false,
  as: Tag = "div",
}) {
  const ref = useRef(null);
  const [phase, setPhase] = useState("idle"); // idle -> loading -> ready

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = () => {
      if (reduce || !skeleton) {
        setPhase("ready");
        return;
      }
      setPhase("loading");
      timer = setTimeout(() => setPhase("ready"), 520 + delay * 1.4);
    };

    if (!("IntersectionObserver" in window)) {
      start();
      return () => clearTimeout(timer);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          start();
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [delay, skeleton]);

  const classes = [
    "reveal",
    `v-${variant}`,
    phase !== "idle" ? "in" : "",
    skeleton ? `sk-wrap phase-${phase}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag ref={ref} className={classes} style={{ transitionDelay: `${delay}ms` }}>
      {skeleton ? (
        <>
          <div className="sk-content">{children}</div>
          <SkeletonOverlay kind={skeleton} />
        </>
      ) : (
        children
      )}
    </Tag>
  );
}
