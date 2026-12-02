import Image from "next/image";
import Link from "next/link";

/* Copy, links and measurements are from home.md ("Find the right shape for your vehicle") */
const SHAPES = [
  { img: "shape-standard", w: 1100, h: 208, title: "A standard car recess", text: "A 520 x 111 mm rectangle is our usual starting point.", tag: "520 x 111 mm", href: "/prices-and-ordering", on: true },
  { img: "shape-short", w: 1100, h: 347, title: "A shorter registration", text: "A shorter backing can take away empty space.", tag: "Variable length", href: "/short-number-plate" },
  { img: "shape-hex", w: 1100, h: 234, title: "Angled ends", text: "Our hex number plates change the outline of a single-line plate.", tag: "Hex plates", href: "/hex-number-plate" },
  { img: "shape-oversized", w: 1100, h: 242, title: "A deep recess on a tailgate", text: "Our oversized rear plates measure 533 x 152 mm.", tag: "533 x 152 mm", href: "/oversized-number-plate" },
  { img: "shape-japanese", w: 800, h: 359, title: "An imported car", text: "The Japanese import format is a compact two-line option.", tag: "Japanese format", href: "/japanese-import-number-plate" },
  { img: "shape-moto", w: 800, h: 415, title: "A bike", text: "The motorcycle plate is a yellow two-line rear.", tag: "Motorcycle plate", href: "/motorcycle-number-plate" },
];

export default function ShapesSection() {
  return (
    <section className="shapes" id="plate-shapes" aria-labelledby="shapes-title">
      <div className="shapes-art">
        <Image className="shapes-bg" src="/shapes-bg.webp" alt="" fill sizes="100vw" />

        {/* the standard plate sitting in the bumper recess, with its measurements */}
        <div className="bumper-plate" aria-hidden="false">
          <span className="dim dim-w">
            <i />
            <b>520 mm (width)</b>
            <i />
          </span>
          <Image src="/shape-standard.webp" alt="Standard 520 x 111 mm number plate in a bumper recess" width={1100} height={208} sizes="30vw" />
          <span className="dim dim-h">
            <i />
            <b>
              111 mm
              <small>(height)</small>
            </b>
            <i />
          </span>
        </div>

        <div className="shapes-wrap container">
        <div className="shapes-copy">
          <h2 id="shapes-title" className="shapes-title">
            Find The Right <em>Shape</em> For Your Vehicle
          </h2>
          <p className="shapes-sub">From standard to custom, we&rsquo;ve got the perfect fit for every car.</p>
        </div>

        <ul className="shape-cards">
          {SHAPES.map((s) => (
            <li key={s.img} className={`shape-card ${s.on ? "shape-card-on" : ""}`}>
              <Link href={s.href}>
                <span className="sc-img">
                  <Image src={`/${s.img}.webp`} alt="" width={s.w} height={s.h} sizes="16vw" />
                </span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <span className="sc-tag">{s.tag}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="podium-plates" aria-hidden="true">
          {["shape-standard", "shape-hex", "shape-oversized", "shape-japanese", "shape-moto"].map((n, i) => (
            <Image key={n} className={`pp pp-${i}`} src={`/${n}.webp`} alt="" width={800} height={300} sizes="14vw" />
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}
