"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import Image from "next/image";

/* -------------------------------------------------------------------------
 * Stylised 3D developer built from primitives (no model files needed).
 *  - headphones + glasses + "</>" chest badge
 *  - stands at a desk typing on a laptop (coffee mug with steam beside it)
 *  - movement actions: wave, stretch, nod, coffee (buttons or click); one wave on load, then he just types
 *  - two floating panels: code being typed live + a terminal
 *  - pulse rings, rising data particles, head follows the pointer
 * Light on resources: pauses off-screen / hidden tab, static pose for
 * prefers-reduced-motion, photo fallback if WebGL is unavailable.
 * ---------------------------------------------------------------------- */

// Change these to restyle the character.
const COLORS = {
  skin: 0xa8734f,
  hair: 0x14110f,
  hoodie: 0x0f766e,
  hoodieLight: 0x14a398,
  string: 0xe5e7eb,
  jeans: 0x1e293b,
  shoe: 0xe2e8f0,
  accent: 0x2dd4bf,
  platform: 0x16213a,
};

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const std = (color, roughness = 0.65) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.05 });

function roundedRectPath(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/* ---------- typed "code window" panel ---------- */
const CSHARP = [
  [["public class ", "#c084fc"], ["Navin", "#5eead4"]],
  [["{", "#94a3b8"]],
  [["  string ", "#c084fc"], ["Stack", "#e2e8f0"], [" = ", "#94a3b8"], ['".NET + Python"', "#fbbf24"], [";", "#94a3b8"]],
  [["  void ", "#c084fc"], ["Build", "#60a5fa"], ["() => ", "#94a3b8"], ["Ship", "#60a5fa"], ["();", "#94a3b8"]],
  [["}", "#94a3b8"]],
];

const TERMINAL = [
  [["$ ", "#2dd4bf"], ["dotnet run", "#e2e8f0"]],
  [["info: ", "#34d399"], ["listening on :5000", "#94a3b8"]],
  [["$ ", "#2dd4bf"], ["uvicorn main:app", "#e2e8f0"]],
  [["INFO: ", "#34d399"], ["startup complete", "#94a3b8"]],
];

class TypedPanel {
  constructor(title, lines, rate = 20) {
    this.title = title;
    this.lines = lines;
    this.rate = rate; // characters per second
    this.total = lines.reduce((n, segs) => n + segs.reduce((m, [t]) => m + t.length, 0), 0);
    this.hold = rate * 2.6; // pause (in chars) before looping
    this.canvas = document.createElement("canvas");
    this.canvas.width = 640;
    this.canvas.height = 400;
    this.g = this.canvas.getContext("2d");
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;
    this.key = -1;
    this.draw(this.total, true);
  }

  draw(shown, cursorOn) {
    const g = this.g;
    g.clearRect(0, 0, 640, 400);
    roundedRectPath(g, 6, 6, 628, 388, 28);
    g.fillStyle = "rgba(11, 18, 32, 0.93)";
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = "rgba(45, 212, 191, 0.75)";
    g.stroke();

    ["#f87171", "#fbbf24", "#34d399"].forEach((col, i) => {
      g.beginPath();
      g.arc(44 + i * 30, 46, 9, 0, Math.PI * 2);
      g.fillStyle = col;
      g.fill();
    });
    g.font = `500 22px ${MONO}`;
    g.fillStyle = "#64748b";
    g.textAlign = "right";
    g.fillText(this.title, 604, 54);
    g.textAlign = "left";

    g.font = `600 27px ${MONO}`;
    let remaining = shown;
    let cx = 38;
    let cy = 128;
    for (let row = 0; row < this.lines.length; row++) {
      let x = 38;
      const y = 128 + row * 50;
      cx = x;
      cy = y;
      for (const [text, color] of this.lines[row]) {
        if (remaining <= 0) break;
        const part = text.slice(0, remaining);
        g.fillStyle = color;
        g.fillText(part, x, y);
        x += g.measureText(part).width;
        remaining -= part.length;
        cx = x;
      }
      if (remaining <= 0) break;
    }
    if (cursorOn) {
      g.fillStyle = "#2dd4bf";
      g.fillRect(cx + 3, cy - 24, 14, 30);
    }
    this.texture.needsUpdate = true;
  }

  /** Redraws only when the visible text or cursor state changes. */
  update(t) {
    const chars = Math.min(Math.floor((t * this.rate) % (this.total + this.hold)), this.total);
    const blink = Math.floor(t * 2.5) % 2 === 0;
    const key = chars * 2 + (blink ? 1 : 0);
    if (key !== this.key) {
      this.key = key;
      this.draw(chars, blink);
    }
  }

  dispose() {
    this.texture.dispose();
  }
}

function badgeTexture(text, color = "#e2e8f0") {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 96;
  const g = c.getContext("2d");
  g.font = `700 56px ${MONO}`;
  g.fillStyle = color;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 64, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const smooth = (x) => x * x * (3 - 2 * x);

/** Movement actions the visitor (or the auto-cycle) can trigger. */
const ACTIONS = [
  { id: "wave", label: "Wave", icon: "bi-emoji-smile", dur: 3.4 },
  { id: "stretch", label: "Stretch", icon: "bi-arrows-expand", dur: 3.6 },
  { id: "nod", label: "Nod", icon: "bi-hand-thumbs-up", dur: 2.4 },
  { id: "coffee", label: "Coffee", icon: "bi-cup-hot", dur: 7 },
];
// The developer stays in his base pose (typing at the laptop). Only one friendly wave on load;
// every other action runs when a visitor triggers it. Add ids here to bring back auto-play (e.g. "coffee").
const AUTO_ORDER = ["wave"];

/** 0..1 envelope: ease in, hold, ease out. */
function envelope(k, dur) {
  const a = 0.6;
  const b = 0.7;
  if (k < a) return smooth(k / a);
  if (k > dur - b) return smooth(Math.max((dur - k) / b, 0));
  return 1;
}

/** Where the mug stands on the desk (the arm poses below are solved to reach this spot). */
const MUG_SPOT = { x: 0.72, z: 0.55 };

/** Arm poses for the coffee action (solved so the hand reaches the mug, a mid-way point, then the mouth). */
const COFFEE_GRAB = { sx: 0.288, sy: 0.113, sz: 0.177, ex: -0.931, ez: 0, lean: 0.15 };
const COFFEE_MID = { sx: 0.13, sy: -0.271, sz: 0.692, ex: -1.945, ez: 0, lean: 0.1 };
const COFFEE_SIP = { sx: -0.819, sy: -1.145, sz: 0.563, ex: -1.992, ez: 0, lean: 0.05 };
// Where the cup sits relative to the hand: in front of it when grabbing, above it when sipping.
const GRIP_GRAB = new THREE.Vector3(0, 0, 0.16);
const GRIP_SIP = new THREE.Vector3(0, 0.12, -0.02);
const MUG_SCALE = 1.25;

/**
 * Coffee timeline: reach -> grab -> lift to mouth -> two sips -> lower -> put back -> return to typing.
 * Returns the target pose, its weight against the typing pose, whether the mug is in hand,
 * the sip amount and the grip blend (0 = at the desk, 1 = at the mouth).
 */
function coffeeState(k) {
  const mix = (a, b, u) => ({
    sx: a.sx + (b.sx - a.sx) * u, sy: a.sy + (b.sy - a.sy) * u, sz: a.sz + (b.sz - a.sz) * u,
    ex: a.ex + (b.ex - a.ex) * u, ez: 0, lean: a.lean + (b.lean - a.lean) * u,
  });
  const bump = (x, a, b) => (x > a && x < b ? Math.sin((Math.PI * (x - a)) / (b - a)) : 0);
  let pose = COFFEE_GRAB;
  let w = 1;
  let grip = 0;
  if (k < 1.0) w = smooth(k);
  else if (k < 1.4) pose = COFFEE_GRAB;
  else if (k < 2.1) {
    const u = smooth((k - 1.4) / 0.7);
    pose = mix(COFFEE_GRAB, COFFEE_MID, u);
    grip = 0.5 * u;
  } else if (k < 2.9) {
    const u = smooth((k - 2.1) / 0.8);
    pose = mix(COFFEE_MID, COFFEE_SIP, u);
    grip = 0.5 + 0.5 * u;
  } else if (k < 4.7) {
    pose = COFFEE_SIP;
    grip = 1;
  } else if (k < 5.4) {
    const u = smooth((k - 4.7) / 0.7);
    pose = mix(COFFEE_SIP, COFFEE_MID, u);
    grip = 1 - 0.5 * u;
  } else if (k < 6.1) {
    const u = smooth((k - 5.4) / 0.7);
    pose = mix(COFFEE_MID, COFFEE_GRAB, u);
    grip = 0.5 - 0.5 * u;
  } else if (k < 6.4) pose = COFFEE_GRAB;
  else w = 1 - smooth(Math.min((k - 6.4) / 0.6, 1));
  const sip = Math.max(bump(k, 3.1, 3.8), bump(k, 4.0, 4.6));
  return { pose, w, held: k >= 1.0 && k < 6.2, sip, grip };
}

/** Mug with a steam wisp (origin at the base of the cup). */
function buildMug() {
  const mug = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.16, 20), white);
  cup.position.y = 0.08;
  mug.add(cup);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), new THREE.MeshBasicMaterial({ color: 0x3b2417 }));
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.161;
  mug.add(coffee);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 16, Math.PI), white);
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.09, 0.08, 0);
  mug.add(handle);
  const steam = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })
    );
    mug.add(m);
    return { m, offset: i / 3 };
  });
  return { group: mug, steam };
}

/** Standing desk with a laptop and a coffee mug. */
function buildDesk() {
  const desk = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.09, 1.25), new THREE.MeshStandardMaterial({ color: 0x24324f, roughness: 0.5, metalness: 0.15 }));
  top.position.set(0, 1.375, 1.05);
  desk.add(top);

  const edge = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.025, 0.025), new THREE.MeshBasicMaterial({ color: COLORS.accent }));
  edge.position.set(0, 1.4, 1.68);
  desk.add(edge);

  const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.5 });
  [[-1.05, 0.5], [1.05, 0.5], [-1.05, 1.6], [1.05, 1.6]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.24, 12), legMat);
    leg.position.set(x, 0.72, z);
    desk.add(leg);
  });

  // Laptop: base + lid leaning back (screen faces the developer)
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.7), new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.35, metalness: 0.6 }));
  base.position.set(0, 1.44, 1.0);
  desk.add(base);

  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 1.46, 1.35); // hinge at the far edge
  lidGroup.rotation.x = 0.3;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.03), new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.3, metalness: 0.7 }));
  lid.position.y = 0.26;
  lidGroup.add(lid);
  const logo = new THREE.Mesh(new THREE.CircleGeometry(0.075, 28), new THREE.MeshBasicMaterial({ color: COLORS.accent }));
  logo.position.set(0, 0.26, 0.017);
  lidGroup.add(logo);
  const halo = new THREE.Mesh(
    new THREE.CircleGeometry(0.17, 28),
    new THREE.MeshBasicMaterial({ color: COLORS.accent, transparent: true, opacity: 0.22, depthWrite: false })
  );
  halo.position.set(0, 0.26, 0.016);
  lidGroup.add(halo);
  desk.add(lidGroup);

  // Coffee mug (picked up during the "coffee" action)
  const mugObj = buildMug();
  mugObj.group.position.set(MUG_SPOT.x, 1.42, MUG_SPOT.z);
  mugObj.group.scale.setScalar(MUG_SCALE);
  desk.add(mugObj.group);

  return { desk, logo, halo, steam: mugObj.steam, mug: mugObj.group };
}

function buildHuman() {
  const human = new THREE.Group();

  const skin = std(COLORS.skin, 0.7);
  const hoodie = std(COLORS.hoodie, 0.92);
  const jeans = std(COLORS.jeans, 0.85);
  const hair = std(COLORS.hair, 0.9);
  const dark = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.4 });

  // Legs + shoes
  [-1, 1].forEach((s) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.75, 6, 14), jeans);
    leg.position.set(s * 0.2, 0.75, 0);
    human.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.44), std(COLORS.shoe, 0.6));
    shoe.position.set(s * 0.2, 0.18, 0.08);
    human.add(shoe);
  });

  // Torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.44, 0.55, 8, 18), hoodie);
  torso.position.y = 1.95;
  torso.scale.set(1.12, 1, 0.7);
  human.add(torso);

  // "</>" chest badge
  const badgeTex = badgeTexture("</>");
  const badge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.26),
    new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true, toneMapped: false })
  );
  badge.position.set(-0.2, 2.2, 0.322);
  human.add(badge);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.22, 16), skin);
  neck.position.y = 2.72;
  human.add(neck);

  // Head group (pivots at the neck so it can look around)
  const head = new THREE.Group();
  head.position.set(0, 3.1, 0);
  human.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), skin);
  skull.scale.set(0.92, 1.05, 0.98);
  head.add(skull);

  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), skin);
    ear.position.set(s * 0.385, 0, 0);
    ear.scale.set(0.6, 1, 0.8);
    head.add(ear);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), skin);
  nose.position.set(0, -0.06, 0.4);
  head.add(nose);

  const mouth = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.022, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x5b2e22, roughness: 0.6 })
  );
  mouth.position.set(0, -0.2, 0.37);
  head.add(mouth);

  const eyes = [];
  const glassFrame = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.35, metalness: 0.4 });
  const lensMat = new THREE.MeshBasicMaterial({ color: COLORS.accent, transparent: true, opacity: 0.2, side: THREE.DoubleSide });
  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 14), dark);
    eye.position.set(s * 0.16, 0.04, 0.365);
    head.add(eye);
    eyes.push(eye);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.028, 0.03), hair);
    brow.position.set(s * 0.16, 0.14, 0.36);
    brow.rotation.z = s * -0.12;
    head.add(brow);

    // glasses: frame ring + tinted lens + temple arm
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.014, 8, 28), glassFrame);
    ring.position.set(s * 0.16, 0.04, 0.392);
    head.add(ring);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.092, 24), lensMat);
    lens.position.set(s * 0.16, 0.04, 0.393);
    head.add(lens);
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.34), glassFrame);
    temple.position.set(s * 0.285, 0.05, 0.23);
    head.add(temple);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.014), glassFrame);
  bridge.position.set(0, 0.06, 0.395);
  head.add(bridge);

  // Hair (mostly hidden under the hood)
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.455, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), hair);
  cap.scale.set(0.98, 1.04, 1.03);
  cap.position.y = 0.02;
  cap.rotation.x = -0.3;
  head.add(cap);

  // Hood (up): domed top + a back/side shell that is open at the front, with a brim over the forehead
  const hoodMat = new THREE.MeshStandardMaterial({ color: COLORS.hoodie, roughness: 0.92, side: THREE.DoubleSide });
  const rimMat = new THREE.MeshStandardMaterial({ color: COLORS.hoodieLight, roughness: 0.85 });
  const hoodGroup = new THREE.Group();
  hoodGroup.scale.set(0.99, 1.06, 1.06);
  hoodGroup.position.set(0, 0, -0.05);
  const R = 0.5;
  const BRIM = Math.PI * 0.28; // polar angle of the brim line
  const END = Math.PI * 0.82; // where the hood ends at the neck
  const OPEN = 0.62; // half-angle of the face opening
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 20, 0, Math.PI * 2, 0, BRIM), hoodMat);
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(R, 40, 28, Math.PI / 2 + OPEN, Math.PI * 2 - OPEN * 2, BRIM, END - BRIM),
    hoodMat
  );
  hoodGroup.add(dome, shell);
  // rim: down one side of the face opening, across the brim, down the other side
  const rp = (theta, phi) => new THREE.Vector3(-Math.cos(phi) * Math.sin(theta) * R, Math.cos(theta) * R, Math.sin(phi) * Math.sin(theta) * R);
  const rimPts = [];
  const sideA = Math.PI / 2 + OPEN;
  const sideB = Math.PI / 2 - OPEN;
  for (let i = 0; i <= 10; i++) rimPts.push(rp(END - ((END - BRIM) * i) / 10, sideA));
  for (let i = 1; i < 10; i++) rimPts.push(rp(BRIM, sideA + ((sideB - sideA) * i) / 10));
  for (let i = 0; i <= 10; i++) rimPts.push(rp(BRIM + ((END - BRIM) * i) / 10, sideB));
  const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, false, "centripetal"), 80, 0.03, 8), rimMat);
  hoodGroup.add(rim);
  head.add(hoodGroup);

  // Headphones worn over the hood: arched band + ear cups with a glowing ring
  const bandMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.3 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.035, 10, 40, Math.PI), bandMat);
  band.position.set(0, -0.02, -0.03);
  head.add(band);
  [-1, 1].forEach((s) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 24), bandMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(s * 0.6, -0.02, -0.03);
    head.add(cup);
    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(0.095, 24),
      new THREE.MeshBasicMaterial({ color: COLORS.accent, side: THREE.DoubleSide })
    );
    glow.rotation.y = Math.PI / 2;
    glow.position.set(s * 0.653, -0.02, -0.03);
    head.add(glow);
  });

  // Hoodie drawstrings
  const stringMat = new THREE.MeshStandardMaterial({ color: COLORS.string, roughness: 0.7 });
  [-1, 1].forEach((s) => {
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 8), stringMat);
    str.position.set(s * 0.1, 2.4, 0.268);
    str.rotation.x = -0.28;
    human.add(str);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), stringMat);
    tip.position.set(s * 0.1, 2.28, 0.3);
    human.add(tip);
  });

  // Arms: shoulder -> elbow -> hand, each a pivot group so they can rotate.
  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.rotation.order = "YXZ"; // lean out (Z), pitch forward (X), then yaw inwards (Y)
    shoulder.position.set(side * 0.54, 2.45, 0);

    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), hoodie);
    shoulder.add(joint);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.26, 6, 12), hoodie);
    upper.position.y = -0.28;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.56;
    shoulder.add(elbow);

    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.3, 6, 12), hoodie); // sleeve; only the hand is bare
    fore.position.y = -0.27;
    elbow.add(fore);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), skin);
    hand.position.y = -0.58;
    elbow.add(hand);

    human.add(shoulder);
    return { shoulder, elbow, hand, side };
  };

  const armL = makeArm(-1); // camera-left
  const armR = makeArm(1); // camera-right (waves)

  return { human, torso, head, eyes, armL, armR, badgeTex };
}

export default function HumanScene() {
  const mountRef = useRef(null);
  const triggerRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(null);
  const [still, setStill] = useState(false); // reduced motion: no movement
  const [showControls, setShowControls] = useState(false); // buttons are hidden until asked for

  // Remember the visitor's choice (this component only renders in the browser).
  useEffect(() => {
    try {
      setShowControls(localStorage.getItem("scene-controls") === "1");
    } catch {}
  }, []);
  const toggleControls = () =>
    setShowControls((v) => {
      try {
        localStorage.setItem("scene-controls", v ? "0" : "1");
      } catch {}
      return !v;
    });

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const announceReady = () => {
      window.__sceneReady = true;
      window.dispatchEvent(new Event("scene-ready"));
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStill(reduceMotion);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      setFailed(true);
      announceReady();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

    // Lights
    scene.add(new THREE.HemisphereLight(0xcfeeff, 0x0b1220, 1.0));
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(3, 5, 6);
    scene.add(key);
    const rim = new THREE.PointLight(COLORS.accent, 55, 14);
    rim.position.set(-3.2, 3, -2);
    scene.add(rim);
    const glow = new THREE.PointLight(COLORS.accent, 1.1, 3.2); // soft laptop glow on the developer
    glow.position.set(0, 2.1, 1.0);
    scene.add(glow);

    // Character
    const { human, torso, head, eyes, armL, armR, badgeTex } = buildHuman();
    human.position.y = 0.1;
    scene.add(human);

    // Desk + laptop + mug
    const { desk, logo, halo, steam, mug } = buildDesk();
    scene.add(desk);
    const held = buildMug(); // the mug while it is in his hand
    held.group.visible = false;
    held.group.scale.setScalar(MUG_SCALE);
    scene.add(held.group);
    const steamAll = [...steam, ...held.steam];
    const handPos = new THREE.Vector3();
    const cupCenter = new THREE.Vector3();
    const cupHalf = new THREE.Vector3();

    // Platform + pulse rings
    const platform = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.2, 56), std(COLORS.platform, 0.5));
    scene.add(platform);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.028, 10, 90), new THREE.MeshBasicMaterial({ color: COLORS.accent }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.1;
    scene.add(ring);
    const pulses = [0, 0.5].map((offset) => {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(2.1, 0.02, 8, 90),
        new THREE.MeshBasicMaterial({ color: COLORS.accent, transparent: true, opacity: 0, depthWrite: false })
      );
      m.rotation.x = Math.PI / 2;
      m.position.y = 0.12;
      scene.add(m);
      return { m, offset };
    });

    // Floating panels (code being typed + terminal)
    const panelCode = new TypedPanel("Program.cs", CSHARP, 20);
    const panelTerm = new TypedPanel("terminal", TERMINAL, 16);
    const panelGeo = new THREE.PlaneGeometry(2.05, 1.28);
    const panelMat = (tex) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: THREE.DoubleSide });
    const panelA = new THREE.Mesh(panelGeo, panelMat(panelCode.texture));
    panelA.position.set(-2.2, 3.05, 0.3);
    panelA.rotation.y = 0.35;
    scene.add(panelA);
    const panelB = new THREE.Mesh(panelGeo, panelMat(panelTerm.texture));
    panelB.position.set(2.25, 1.55, 0.4);
    panelB.rotation.y = -0.35;
    scene.add(panelB);

    // Rising data particles
    const count = 70;
    const pos = new Float32Array(count * 3);
    const speed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 2.6 + Math.random() * 2.0;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = 0.2 + Math.random() * 4.6;
      pos[i * 3 + 2] = Math.sin(a) * r * 0.55;
      speed[i] = 0.15 + Math.random() * 0.35;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: COLORS.accent, size: 0.06, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    scene.add(particles);

    // Sizing: keep the whole scene (panels included) in view at any aspect ratio.
    const resize = () => {
      const w = Math.max(mount.clientWidth, 1);
      const h = Math.max(mount.clientHeight, 1);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const distForHeight = 3.0 / tanV;
      const distForWidth = 3.45 / (tanV * camera.aspect);
      camera.position.set(0, 2.75, Math.max(distForHeight, distForWidth));
      camera.lookAt(0, 1.8, 0);
      camera.updateProjectionMatrix();
      if (reduceMotion) renderer.render(scene, camera);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // ---- Poses -----------------------------------------------------------
    const lerp = THREE.MathUtils.lerp;
    const TYPE = { sx: -0.35, sy: 0.28, sz: 0.06, ex: -0.75 };
    const applyTyping = (arm, t, phase) => {
      arm.shoulder.rotation.set(TYPE.sx, -arm.side * TYPE.sy, arm.side * TYPE.sz);
      arm.elbow.rotation.set(TYPE.ex + (t === null ? 0 : Math.sin(t * 13 + phase) * 0.06), 0, 0);
    };
    /** Blend an arm from its current (typing) pose towards a target pose. */
    const toPose = (arm, p, w) => {
      const sr = arm.shoulder.rotation;
      const er = arm.elbow.rotation;
      sr.x = lerp(sr.x, p.sx, w);
      sr.y = lerp(sr.y, p.sy, w);
      sr.z = lerp(sr.z, p.sz, w);
      er.x = lerp(er.x, p.ex, w);
      er.z = lerp(er.z, p.ez, w);
    };

    // ---- Movement actions (auto-cycle + buttons + click) ------------------
    let action = null; // { id, start, dur }
    let nowT = 0;
    let nextAuto = 0.9;
    let autoIdx = 0;
    let clickIdx = 0;
    const startAction = (id) => {
      const def = ACTIONS.find((a) => a.id === id);
      if (!def) return;
      action = { id, start: nowT, dur: def.dur };
      setActive(id);
    };
    triggerRef.current = reduceMotion ? null : startAction;
    const onClick = () => {
      if (reduceMotion) return;
      startAction(ACTIONS[clickIdx++ % ACTIONS.length].id);
    };
    mount.addEventListener("click", onClick);

    // Pointer: head + body lean towards the cursor/finger.
    const pointer = { x: 0, y: 0 };
    const look = { x: 0, y: 0 };
    const onMove = (e) => {
      const r = mount.getBoundingClientRect();
      pointer.x = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      pointer.y = THREE.MathUtils.clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
    };
    const onLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    mount.addEventListener("pointerleave", onLeave);

    // Animation loop (paused when off-screen or tab hidden)
    const startTime = performance.now();
    let raf = 0;
    let visible = true;
    let nextBlink = 2.5;
    let announced = false;
    let lastT = 0;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const t = (performance.now() - startTime) / 1000;
      const dt = Math.min(t - lastT, 0.1);
      lastT = t;
      nowT = t;

      let coffeeHeld = false;
      let coffeeTilt = 0;
      let coffeeGrip = 0;

      // Schedule / finish actions
      if (!action && autoIdx < AUTO_ORDER.length && t >= nextAuto) {
        startAction(AUTO_ORDER[autoIdx++]);
      }
      let name = null;
      let w = 0;
      if (action) {
        const k = t - action.start;
        if (k >= action.dur) {
          action = null;
          nextAuto = t + 5.5;
          setActive(null);
        } else {
          name = action.id;
          w = envelope(k, action.dur);
        }
      }

      // Base: breathing, pointer-follow, blinking
      const breath = Math.sin(t * 1.7);
      torso.scale.set(1.12, 1 + breath * 0.012, 0.7);
      torso.rotation.set(0, 0, 0);
      look.x += (pointer.x * 0.6 - look.x) * 0.06;
      look.y += (pointer.y * 0.35 - look.y) * 0.06;
      human.position.set(look.x * 0.1, 0.1, 0);
      human.rotation.set(0, look.x * 0.2, -look.x * 0.03);
      head.position.y = 3.1 + breath * 0.01;
      head.rotation.set(0.08 + look.y * 0.5 + Math.sin(t * 0.8) * 0.015, look.x, 0);

      const blinking = t > nextBlink && t < nextBlink + 0.13;
      eyes.forEach((e) => e.scale.set(1, blinking ? 0.1 : 1, 1));
      if (t > nextBlink + 0.13) nextBlink = t + 2.5 + Math.random() * 3;

      // Arms: typing, then overlay the current action
      applyTyping(armL, t, 0);
      applyTyping(armR, t, Math.PI);

      if (name === "wave") {
        toPose(armR, { sx: 0, sy: 0, sz: 1.9, ex: -0.1, ez: 0.8 + Math.sin(t * 10) * 0.35 }, w);
      } else if (name === "stretch") {
        [armL, armR].forEach((arm) => toPose(arm, { sx: 0, sy: 0, sz: arm.side * 2.95, ex: 0, ez: 0 }, w));
        human.position.y += w * 0.05;
        head.rotation.x -= w * 0.45;
        torso.rotation.x = -0.1 * w;
      } else if (name === "nod") {
        head.rotation.x += w * Math.sin(t * 9) * 0.22;
        head.position.y += w * Math.sin(t * 9) * 0.015;
      } else if (name === "coffee") {
        const c = coffeeState(t - action.start);
        toPose(armR, c.pose, c.w);
        human.rotation.x = c.pose.lean * c.w;
        head.rotation.x -= 0.3 * c.sip;
        coffeeHeld = c.held;
        coffeeTilt = 0.6 * c.sip;
        coffeeGrip = c.grip;
      }

      // The mug: on the desk, or in his hand (follows the hand, tilts while sipping)
      mug.visible = !coffeeHeld;
      held.group.visible = coffeeHeld;
      if (coffeeHeld) {
        human.updateMatrixWorld(true);
        armR.hand.getWorldPosition(handPos);
        held.group.rotation.set(-coffeeTilt, 0, 0);
        cupCenter.lerpVectors(GRIP_GRAB, GRIP_SIP, coffeeGrip).add(handPos);
        held.group.position.copy(cupCenter).sub(cupHalf.set(0, 0.08 * MUG_SCALE, 0).applyEuler(held.group.rotation));
      }

      // Live code / terminal
      panelCode.update(t);
      panelTerm.update(t + 3);

      // Floating panels, laptop glow, steam, pulse rings, particles
      panelA.position.y = 3.05 + Math.sin(t * 0.9) * 0.09;
      panelA.rotation.y = 0.35 + Math.sin(t * 0.5) * 0.05;
      panelB.position.y = 1.55 + Math.sin(t * 0.8 + 1.4) * 0.09;
      panelB.rotation.y = -0.35 + Math.sin(t * 0.55 + 1) * 0.05;
      halo.material.opacity = 0.18 + Math.sin(t * 2.2) * 0.07;
      logo.scale.setScalar(1 + Math.sin(t * 2.2) * 0.06);
      steamAll.forEach(({ m, offset }) => {
        const p = (t * 0.4 + offset) % 1;
        m.position.set(Math.sin(p * 6 + offset * 9) * 0.03, 0.2 + p * 0.38, 0);
        m.scale.setScalar(0.7 + p * 1.1);
        m.material.opacity = Math.sin(p * Math.PI) * 0.28;
      });
      pulses.forEach(({ m, offset }) => {
        const p = (t * 0.45 + offset) % 1;
        m.scale.setScalar(1 + p * 0.6);
        m.material.opacity = (1 - p) * 0.55;
      });
      const arr = pGeo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        arr[i * 3 + 1] += speed[i] * dt;
        if (arr[i * 3 + 1] > 4.9) arr[i * 3 + 1] = 0.2;
      }
      pGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
      if (!announced) {
        announced = true;
        announceReady();
      }
    };

    let io;
    if (reduceMotion) {
      // Static pose: render once (resize() re-renders as needed).
      applyTyping(armL, null, 0);
      applyTyping(armR, null, 0);
      head.rotation.x = 0.08;
      renderer.render(scene, camera);
      announceReady();
    } else {
      io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
      });
      io.observe(mount);
      frame();
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io?.disconnect();
      triggerRef.current = null;
      window.removeEventListener("pointermove", onMove);
      mount.removeEventListener("pointerleave", onLeave);
      mount.removeEventListener("click", onClick);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      [panelCode, panelTerm].forEach((p) => p.dispose());
      badgeTex.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  if (failed) {
    // WebGL unavailable: show the photo instead of an empty box.
    return (
      <div className="scene-fallback">
        <Image src="/profile.jpg" alt="Navin Kumar K" width={360} height={360} className="avatar-img" priority />
      </div>
    );
  }

  return (
    <>
      <div
        ref={mountRef}
        className="scene-mount"
        role="img"
        aria-label="Animated 3D developer at a desk with a laptop. Click to make him move."
      />
      {showControls && (
        <div id="scene-actions" className="scene-controls" role="group" aria-label="Make the developer move">
          {ACTIONS.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`scene-btn ${active === a.id ? "is-active" : ""}`}
              aria-pressed={active === a.id}
              disabled={still}
              onClick={() => triggerRef.current?.(a.id)}
            >
              <i className={`bi ${a.icon}`} aria-hidden="true" /> {a.label}
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        className="scene-toggle"
        aria-expanded={showControls}
        aria-controls="scene-actions"
        onClick={toggleControls}
      >
        <i className={`bi ${showControls ? "bi-eye-slash" : "bi-sliders"}`} aria-hidden="true" />{" "}
        {showControls ? "Hide controls" : "Controls"}
      </button>
    </>
  );
}
