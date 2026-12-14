"use client";

import { useEffect, useState } from "react";

/** Terminal-style typewriter that cycles through roles. Static for reduced motion. */
export default function TypedRole({ roles }) {
  // Start with the first role fully shown so server HTML and no-JS users see real text.
  const [text, setText] = useState(roles[0]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let index = 0;
    let deleting = true; // first role is already shown: pause, then erase it
    let current = roles[0];
    let timer;

    const tick = () => {
      if (deleting) {
        current = current.slice(0, -1);
        setText(current);
        if (current.length === 0) {
          deleting = false;
          index = (index + 1) % roles.length;
          timer = setTimeout(tick, 280);
        } else {
          timer = setTimeout(tick, 38);
        }
      } else {
        const target = roles[index];
        current = target.slice(0, current.length + 1);
        setText(current);
        if (current === target) {
          deleting = true;
          timer = setTimeout(tick, 1900);
        } else {
          timer = setTimeout(tick, 75);
        }
      }
    };

    timer = setTimeout(tick, 2600);
    return () => clearTimeout(timer);
  }, [roles]);

  return (
    <span className="typed" aria-label={roles.join(", ")}>
      <span aria-hidden="true">{text}</span>
      <span className="caret" aria-hidden="true" />
    </span>
  );
}
