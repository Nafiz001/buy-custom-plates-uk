"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Minus, Plus, Rotate3d } from "lucide-react";
import { FINISHES } from "@/lib/site";
import Plate, { type FinishId, type PlateColour } from "./Plate";

const PlateBuilder = dynamic(() => import("./plate-builder/PlateBuilder"), {
  ssr: false,
  loading: () => <p className="bld-loading" role="status">Loading the plate builder...</p>,
});

const DEFAULT_REG = "AB12 CDE";
const VEHICLES: { name: string; d: string }[] = [
  { name: "Sedan", d: "M3 15v-2c0-1 .8-1.8 2-2l7-1.5 5-4.5h13l6 4.5 5.5 1.2c1.2.3 2 1 2 2.3V15" },
  { name: "Hatchback", d: "M3 15v-2c0-1 .8-1.8 2-2l7-1.5 5-4.5h12l7 4.5.5 3c1.2.3 2 1 2 2.3V15" },
  { name: "SUV", d: "M3 15v-3c0-1 .8-1.8 2-2l5-1 3.5-5h20l3 5 4.5 1c1.2.3 2 1 2 2v3" },
  { name: "Sports", d: "M3 15v-1.5c0-1 .8-1.6 2-1.8l9-2 6-3h9l8 4 5 .8c1.2.2 2 .9 2 2V15" },
];
const COLOURS: { id: PlateColour; label: string }[] = [
  { id: "white", label: "White (front)" },
  { id: "yellow", label: "Yellow (rear)" },
];

/** Tidy what the visitor types: capitals, one space, 8 characters at most (shown plate-style) */
function clean(v: string) {
  return v.toUpperCase().replace(/[^A-Z0-9 ]/g, "").replace(/\s+/g, " ").trimStart().slice(0, 8);
}

export default function Hero() {
  const [input, setInput] = useState("");
  const [finish, setFinish] = useState<FinishId>("3d-gel");
  const [colour, setColour] = useState<PlateColour>("white");
  const [zoom, setZoom] = useState(1);
  const [building, setBuilding] = useState(false);
  const [side, setSide] = useState<string | undefined>();

  /* Every "#plate-builder" link on the page opens the builder here, in place of the showroom car */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href="#plate-builder"]') as HTMLAnchorElement | null;
      if (!a) return;
      e.preventDefault();
      setSide(a.dataset.side);
      setBuilding(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (building) document.getElementById("hero-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [building]);

  const reg = input.trim() || DEFAULT_REG;
  const macro = reg.replace(/\s/g, "").slice(0, 2) || "AB";

  if (building) {
    return (
      <section className="hero hero-building" id="hero-top" aria-labelledby="hero-title">
        <Image className="hero-bg" src="/hero-showroom.webp" alt="" fill sizes="100vw" />
        <div className="hero-veil" aria-hidden="true" />
        <div className="container bld-wrap">
          <div className="bld-head">
            <button type="button" className="bld-back" onClick={() => setBuilding(false)}>
              <ArrowLeft size={18} aria-hidden="true" /> Back
            </button>
            <h1 id="hero-title" className="bld-title">
              Design Your <em>Number Plates</em>
            </h1>
          </div>
          <PlateBuilder initialReg={input.trim()} initialSide={side} />
        </div>
      </section>
    );
  }

  return (
    <section className="hero" id="hero-top" aria-labelledby="hero-title">
      <Image className="hero-bg" src="/hero-showroom.webp" alt="" fill priority sizes="100vw" />
      <div className="hero-veil" aria-hidden="true" />

      <div className="container hero-grid">
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title">
            Buy Custom
            <br />
            Number Plates
            <em> For Your Registration</em>
          </h1>
          <p className="hero-text">
            What would your registration look like in a rounded gel finish, or cut from solid black acrylic? Enter it in our number plate
            builder to see the difference. A printed front or rear plate starts at <strong>£12.45</strong>. A printed front and rear pair is{" "}
            <strong>£24.95</strong>. You&rsquo;re ordering physical plates for your vehicle&rsquo;s registration.
          </p>

          <form
            className="hero-form"
            onSubmit={(e) => {
              e.preventDefault();
              setSide(undefined);
              setBuilding(true);
            }}
          >
            <label htmlFor="reg" className="hero-label">
              Your Registration
            </label>
            <input
              id="reg"
              className="hero-input"
              value={input}
              onChange={(e) => setInput(clean(e.target.value))}
              placeholder="e.g. AB12 CDE"
              autoComplete="off"
              spellCheck={false}
              inputMode="text"
              maxLength={8}
            />
            <button type="submit" className="btn hero-cta">
              Preview My Number Plates
              <ArrowRight size={20} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </form>
        </div>

        <div className="hero-stage" aria-hidden="false">
          <div className="car-rig">
            <Image className="hero-car" src="/car-sedan.webp" alt="Silver saloon car wearing a custom number plate" width={2168} height={1042} priority sizes="(min-width: 1024px) 62vw, 100vw" />
                      <Plate reg={reg} colour={colour} finish={finish} className="car-plate" />
          </div>

          <svg className="hero-link" viewBox="0 0 100 48.06" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0.7 23 L 18.7 32.3" />
          </svg>

          <div className="look-closer">
            <span className="look-note">Look closer</span>
            <svg className="look-arrow" viewBox="0 0 40 50" fill="none" aria-hidden="true">
              <path d="M30 4C12 8 6 24 10 42M3 33l7 10 9-8" />
            </svg>
          </div>

          <div className={`macro finish-${finish} plate-${colour}`} style={{ ["--zoom" as string]: zoom }} role="img" aria-label={`Close-up of ${macro} in ${FINISHES.find((f) => f.id === finish)?.label}`}>
            <span className="macro-chars">{macro}</span>
          </div>
        </div>

        <div className="configurator glass" role="group" aria-label="Plate preview options">
          <div className="cfg-vehicles" role="group" aria-label="Vehicle type">
            {VEHICLES.map((v) => (
              <button key={v.name} type="button" className={`veh ${v.name === "Sedan" ? "veh-on" : ""}`} aria-pressed={v.name === "Sedan"} disabled={v.name !== "Sedan"} title={v.name === "Sedan" ? undefined : "Coming soon"}>
                <svg viewBox="0 0 48 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={v.d} />
                  <path d="M15 15h19" />
                  <circle cx="11" cy="15.5" r="2.6" />
                  <circle cx="38" cy="15.5" r="2.6" />
                </svg>
                {v.name}
              </button>
            ))}
          </div>

          <div className="cfg-sep" aria-hidden="true" />

          <div className="cfg-block cfg-finish">
            <label htmlFor="finish" className="cfg-label">
              Plate finish
            </label>
            <select id="finish" className="cfg-select" value={finish} onChange={(e) => setFinish(e.target.value as FinishId)}>
              {FINISHES.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className="cfg-sep" aria-hidden="true" />

          <button type="button" className="cfg-icon cfg-rotate" aria-label="Rotate view" title="Rotate view (coming soon)">
            <Rotate3d size={24} strokeWidth={1.6} />
          </button>

          <div className="cfg-sep" aria-hidden="true" />

          <div className="cfg-block cfg-zoom" role="group" aria-label="Close-up zoom">
            <button type="button" className="cfg-icon" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}>
              <Plus size={18} />
            </button>
            <button type="button" className="cfg-icon" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.15).toFixed(2)))}>
              <Minus size={18} />
            </button>
          </div>

          <div className="cfg-sep" aria-hidden="true" />

          <div className="cfg-block cfg-swatches" role="radiogroup" aria-label="Plate colour">
            {COLOURS.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={colour === c.id}
                aria-label={c.label}
                className={`swatch swatch-${c.id} ${colour === c.id ? "swatch-on" : ""}`}
                onClick={() => setColour(c.id)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
