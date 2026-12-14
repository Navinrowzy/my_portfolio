"use client";

import { useEffect, useState } from "react";

/**
 * Full-screen skeleton shown while the page and the 3D scene get ready.
 * It fades out once the window has loaded and the scene reported ready
 * (with a minimum display time and a hard timeout).
 */
export default function PageLoader() {
  const [hidden, setHidden] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const MIN = reduce ? 0 : 900;
    const MAX = 3800;
    const start = performance.now();
    document.body.classList.add("is-loading");

    let loadDone = document.readyState === "complete";
    let sceneDone = Boolean(window.__sceneReady);
    let finished = false;
    const timers = [];

    const finish = () => {
      if (finished) return;
      finished = true;
      const wait = Math.max(0, MIN - (performance.now() - start));
      timers.push(
        setTimeout(() => {
          setHidden(true);
          document.body.classList.remove("is-loading");
          document.body.classList.add("is-loaded");
          timers.push(setTimeout(() => setGone(true), 700));
        }, wait)
      );
    };
    const check = () => loadDone && sceneDone && finish();

    const onLoad = () => {
      loadDone = true;
      check();
    };
    const onScene = () => {
      sceneDone = true;
      check();
    };

    window.addEventListener("load", onLoad);
    window.addEventListener("scene-ready", onScene);
    timers.push(
      setTimeout(() => {
        loadDone = sceneDone = true;
        check();
      }, MAX)
    );
    check();

    return () => {
      window.removeEventListener("load", onLoad);
      window.removeEventListener("scene-ready", onScene);
      timers.forEach(clearTimeout);
    };
  }, []);

  if (gone) return null;

  return (
    <div className={`page-loader ${hidden ? "is-hidden" : ""}`} aria-hidden="true">
      <div className="container pt-3">
        <div className="d-flex align-items-center justify-content-between">
          <span className="sk-box sk-logo" />
          <span className="d-none d-lg-flex gap-3">
            {[60, 70, 80, 64, 76].map((w, i) => (
              <span key={i} className="sk-line" style={{ width: w, height: 12 }} />
            ))}
          </span>
          <span className="sk-line d-lg-none" style={{ width: 34, height: 18 }} />
        </div>
      </div>

      <div className="container flex-grow-1 d-flex align-items-center">
        <div className="row w-100 align-items-center g-4">
          <div className="col-12 col-lg-6 order-2 order-lg-1">
            <span className="sk-line mb-3 d-block" style={{ width: 210, height: 30, borderRadius: 999 }} />
            <span className="sk-line mb-2 d-block" style={{ width: "86%", height: 46 }} />
            <span className="sk-line mb-4 d-block" style={{ width: "58%", height: 46 }} />
            <span className="sk-line mb-4 d-block" style={{ width: "48%", height: 22 }} />
            <span className="sk-line mb-2 d-block" style={{ width: "92%" }} />
            <span className="sk-line mb-2 d-block" style={{ width: "84%" }} />
            <span className="sk-line mb-4 d-block" style={{ width: "66%" }} />
            <div className="d-flex gap-2 mb-4">
              {[96, 74, 84, 78].map((w, i) => (
                <span key={i} className="sk-line" style={{ width: w, height: 28, borderRadius: 999 }} />
              ))}
            </div>
            <div className="d-flex gap-3">
              <span className="sk-line" style={{ width: 160, height: 50, borderRadius: 999 }} />
              <span className="sk-line" style={{ width: 130, height: 50, borderRadius: 999 }} />
            </div>
          </div>
          <div className="col-12 col-lg-6 order-1 order-lg-2">
            <div className="sk-box sk-hero-block" />
          </div>
        </div>
      </div>
    </div>
  );
}
