import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, ShieldCheck } from "lucide-react";
import { FINISHES, gbp } from "@/lib/site";
import type { FinishId, PlateColour } from "./Plate";

/* Colours and copy follow the reference image; prices come from lib/site (home.md) */
const CARDS: { id: FinishId; colour: PlateColour; note: string; tilt: string }[] = [
  { id: "printed", colour: "white", note: "Flat, high-quality printed finish", tilt: "--ry:9deg;--rx:2deg;--rz:-1.6deg" },
  { id: "3d-gel", colour: "yellow", note: "Softly domed, resin gel lettering", tilt: "--ry:4deg;--rx:2deg;--rz:-1deg" },
  { id: "4d-acrylic", colour: "white", note: "Solid acrylic letters with straight sides", tilt: "--ry:-6deg;--rx:2deg;--rz:0.8deg" },
  { id: "5d-4d-gel", colour: "yellow", note: "Glossy gel finish over solid acrylic", tilt: "--ry:9deg;--rx:2deg;--rz:-1.2deg" },
  { id: "bevel", colour: "white", note: "Chamfered-edge lettering for a premium look", tilt: "--ry:2deg;--rx:2deg;--rz:-0.6deg" },
  { id: "ghost", colour: "yellow", note: "Discreet carved lettering (legal and fully readable)", tilt: "--ry:-6deg;--rx:2deg;--rz:0.8deg" },
];

export default function LetteringSection({ reg = "AB12 CDE" }: { reg?: string }) {
  return (
    <section className="lettering" id="plate-finishes" aria-labelledby="lettering-title">
      <div className="container lt-inner">
        <header className="lt-head">
          <h2 id="lettering-title" className="lt-title">
            Choose The <em>Lettering</em> First
          </h2>
          <p className="lt-sub">Six ways to give your registration its finish</p>
          <p className="lt-note" aria-hidden="true">
            <span>Same registration.</span>
            <span>Different character.</span>
            <svg viewBox="0 0 200 14" preserveAspectRatio="none">
              <path d="M2 10C50 2 120 2 198 6" />
            </svg>
          </p>
          <p className="lt-intro">
            The easiest finish to recognise is printed lettering. Run your eye across the plate and the black letters sit level with the background. With
            raised lettering, look at the edge of a character such as a B or an 8. 3D gel has a rounded face. On 4D acrylic you can see a flat face above a
            straight side. Both start at {gbp(17.45)} for one standard rectangular plate.
          </p>
        </header>

        <ul className="lt-grid">
          {CARDS.map((c) => {
            const f = FINISHES.find((x) => x.id === c.id)!;
            return (
              <li key={c.id} className="lt-card">
                <Link href={f.href} className="lt-link" aria-label={`${f.label} number plates from ${gbp(f.single)}`}>
                  <div className="lt-stage">
                    <div className="lt-plate" style={c.tilt.split(";").reduce((a, kv) => { const [k, v] = kv.split(":"); return { ...a, [k]: v }; }, {})}>
                      <Image src={c.colour === "yellow" ? "/plate-yellow.webp" : "/plate-white.webp"} alt={`${f.label} number plate ${reg}`} width={1800} height={444} sizes="(min-width: 1100px) 30vw, 90vw" />
                    </div>
                    <Image className="lt-shelf" src="/platform.webp" alt="" aria-hidden="true" width={1800} height={216} sizes="(min-width: 1100px) 32vw, 95vw" />
                  </div>
                  <div className="lt-pill">
                    <b className="lt-name">{f.label}</b>
                    <span className="lt-div" aria-hidden="true" />
                    <span className="lt-desc">{c.note}</span>
                    <span className="lt-div" aria-hidden="true" />
                    <span className="lt-from">
                      From
                      <strong>{gbp(f.single)}</strong>
                    </span>
                    <ArrowRight size={22} strokeWidth={2.4} aria-hidden="true" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="lt-more">
          <div className="lt-board glass">
          <table className="lt-table">
            <caption className="sr-only">Standard rectangular plate prices by finish</caption>
            <thead>
              <tr>
                <th scope="col">Standard rectangular finish</th>
                <th scope="col">One plate</th>
                <th scope="col">Front + rear</th>
              </tr>
            </thead>
            <tbody>
              {FINISHES.map((f) => (
                <tr key={f.id}>
                  <th scope="row">
                    <Link href={f.href}>{f.id === "3d-gel" ? "3D gel" : f.id === "4d-acrylic" ? "4D acrylic" : f.label}</Link>
                  </th>
                  <td>{gbp(f.single)}</td>
                  <td>{gbp(f.pair)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>

          <div className="lt-notes">
          <p className="lt-callout lt-callout-ghost">
            <ShieldCheck size={34} strokeWidth={1.6} aria-hidden="true" />
            <span>Our road-legal Ghost plates carry the BS AU 145e mark and have decorative carved lettering.</span>
          </p>
          <p className="lt-callout">
            <Eye size={34} strokeWidth={1.6} aria-hidden="true" />
            <span>
            If you have a particular look in mind, start with the closest finish above. If you&rsquo;re replacing just one damaged plate, look at the
            surviving plate from the side. A straight-on photograph is good for checking the registration, but it can be surprisingly difficult to tell a
            printed character from a raised one in that view.
            </span>
          </p>
          </div>
        </div>
      </div>
    </section>
  );
}
