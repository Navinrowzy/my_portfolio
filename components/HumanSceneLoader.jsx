"use client";

import dynamic from "next/dynamic";

// three.js only runs in the browser, so it is loaded client-side with a light placeholder.
const HumanScene = dynamic(() => import("./HumanScene"), {
  ssr: false,
  loading: () => <div className="scene-skeleton" aria-hidden="true" />,
});

export default function HumanSceneLoader() {
  return <HumanScene />;
}
