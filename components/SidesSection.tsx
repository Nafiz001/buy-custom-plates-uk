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

export default function SidesSection() {
  const [side, setSide] = useState<Side>("pair");
  const front = side === "front" || side === "pair";
  const rear = side === "rear" || side === "pair";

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
          <Image src="/sides-scene.webp" alt="A front and a rear number plate on a car in a glass showroom" fill sizes="(min-width: 1200px) 80vw, 100vw" priority={false} />
          <Image className={`sides-plate sides-front ${front ? "is-on" : ""}`} src="/plate-white.webp" alt="" width={600} height={148} sizes="12vw" />
          <Image className={`sides-plate sides-rear ${rear ? "is-on" : ""}`} src="/plate-yellow.webp" alt="" width={600} height={148} sizes="14vw" />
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
