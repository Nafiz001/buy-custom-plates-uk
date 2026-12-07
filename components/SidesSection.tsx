"use client";

import Image from "next/image";
import { useState } from "react";

/* Copy from home.md ("Design your front, rear or pair") */
type Side = "front" | "rear" | "pair";

const SIDES: { id: Side; label: string; short: string }[] = [
  { id: "front", label: "Front", short: "One white plate" },
  { id: "rear", label: "Rear", short: "One yellow plate" },
  { id: "pair", label: "Pair", short: "Both sides, one finish" },
];

/* one scene per choice: same room each time; single cars sit in the middle of the platform */
const VIEWS: { id: Side; src: string; alt: string; plates: { src: string; cls: string; style?: { left: string; top: string; width: string } }[] }[] = [
  {
    id: "front",
    src: "/sides-only-front.webp",
    alt: "A front number plate on a car in a glass showroom",
    plates: [{ src: "/plate-white.webp", cls: "sides-front", style: { left: "58.64%", top: "57.31%", width: "11.8%" } }],
  },
  {
    id: "rear",
    src: "/sides-only-rear.webp",
    alt: "A rear number plate on a car in a glass showroom",
    plates: [{ src: "/plate-yellow.webp", cls: "sides-rear", style: { left: "62.05%", top: "53.61%", width: "13.57%" } }],
  },
  {
    id: "pair",
    src: "/sides-scene.webp",
    alt: "A front and a rear number plate on two cars in a glass showroom",
    plates: [
      { src: "/plate-white.webp", cls: "sides-front" },
      { src: "/plate-yellow.webp", cls: "sides-rear" },
    ],
  },
];

export default function SidesSection() {
  const [side, setSide] = useState<Side>("pair");
  return (
    <section className="scene sides" id="front-rear-pair" aria-labelledby="sides-title">
      <div className="scene-in">
        <div className="scene-copy sides-copy">
          <h2 id="sides-title" className="sec-title">
            Design Your Front, Rear Or <em>Pair</em>
          </h2>
          <p>
            Start with the side you need. Choose white for the front of a car, yellow for the rear, or a pair to change both. Then compare finishes using the
            same registration. Seeing the same characters in each finish makes the differences easier to judge. If the recesses are different, check front and
            rear separately.
          </p>
          <p>
            Before ordering, read the preview against your entitlement document one character at a time. Check the side, finish, dimensions and quantity in
            your order summary. A plate preview helps you choose the look. Measuring the vehicle tells you whether the backing will fit.
          </p>
        </div>

        <div className="scene-art sides-art">
          {VIEWS.map((v) => (
            <div key={v.id} className={`sides-view ${side === v.id ? "sides-view-on" : ""}`} aria-hidden={side !== v.id}>
              <Image src={v.src} alt={v.alt} fill sizes="(min-width: 1200px) 80vw, 100vw" />
              {v.plates.map((p) => (
                <Image key={p.cls} className={`sides-plate is-on ${p.cls}`} style={p.style} src={p.src} alt="" width={600} height={148} sizes="14vw" />
              ))}
            </div>
          ))}
        </div>

        <div className="side-tabs glass" role="radiogroup" aria-label="Choose the side to design">
          {SIDES.map((s) => (
            <button key={s.id} type="button" role="radio" aria-checked={side === s.id} className={`side-tab ${side === s.id ? "side-tab-on" : ""}`} onClick={() => setSide(s.id)}>
              {s.label}
            </button>
          ))}
        </div>

        <p className="side-note" aria-hidden="true">
          Preview both sides
          <svg viewBox="0 0 40 24"><path d="M2 20C14 20 24 14 36 4M36 4l-9 1M36 4l-1 9" /></svg>
        </p>

        <div className="side-row">
          {SIDES.map((s) => (
            <a key={s.id} href="#plate-builder" data-side={s.id} className={`side-opt glass ${side === s.id ? "side-opt-on" : ""}`} onClick={() => setSide(s.id)}>
              <span className="side-opt-plates" aria-hidden="true">
                {s.id !== "rear" && <Image src="/plate-white.webp" alt="" width={300} height={74} />}
                {s.id !== "front" && <Image src="/plate-yellow.webp" alt="" width={300} height={74} />}
              </span>
              <span className="side-opt-text">
                <b>{s.label}</b>
                <small>{s.short}</small>
              </span>
            </a>
          ))}
          <a className="sec-cta" href="#plate-builder" data-side={side}>
            Build My Plates
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>
        </div>
      </div>
    </section>
  );
}
