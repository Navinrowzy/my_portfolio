"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Step counter: counts up in discrete steps (e.g. 0.1 or 1) once the
 * element scrolls into view. Shows the final value without JS / with
 * reduced motion.
 */
export default function CountUp({ to, decimals = 0, step = 1, suffix = "", duration = 1800 }) {
  const ref = useRef(null);
  const [value, setValue] = useState(to);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      return;
    }

    setValue(0);
    let raf = 0;
    let started = false;

    const run = () => {
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min((now - t0) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const stepped = p >= 1 ? to : Math.floor((eased * to) / step + 1e-9) * step;
        setValue(stepped);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          run();
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, step, duration]);

  return (
    <span ref={ref} className="count-up">
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
}
