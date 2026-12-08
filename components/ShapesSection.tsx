import Image from "next/image";
import Link from "next/link";
import { ArrowDownToLine, Bike, Hexagon, MoveHorizontal, RectangleHorizontal } from "lucide-react";

/* Copy, links and measurements are from home.md ("Find the right shape for your vehicle") */
const SHAPES = [
  { img: "bcp-4df-standard", w: 1100, h: 235, title: "A standard car recess", text: "A 520 x 111 mm rectangle is our usual starting point.", tag: "520 x 111 mm", href: "/prices-and-ordering", on: true },
  { img: "bcp-4df-short", w: 1100, h: 351, title: "A shorter registration", text: "A shorter backing can take away empty space.", tag: "Variable length", href: "/short-number-plate" },
  { img: "bcp-4df-hex", w: 1100, h: 235, title: "Angled ends", text: "Our hex number plates change the outline of a single-line plate.", tag: "Hex plates", href: "/hex-number-plate" },
  { img: "bcp-4df-oversized", w: 1100, h: 314, title: "A deep recess on a tailgate", text: "Our oversized rear plates measure 533 x 152 mm.", tag: "533 x 152 mm", href: "/oversized-number-plate" },
  { img: "bcp-4df-japanese", w: 800, h: 400, title: "An imported car", text: "The Japanese import format is a compact two-line option.", tag: "Japanese format", href: "/japanese-import-number-plate" },
  { img: "bcp-4df-moto", w: 800, h: 625, title: "A bike", text: "The motorcycle plate is a yellow two-line rear.", tag: "Motorcycle plate", href: "/motorcycle-number-plate" },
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
          <Image src="/bumper-ab12-4df.webp" alt="Standard 520 x 111 mm number plate in a bumper recess" width={1366} height={422} sizes="30vw" />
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

        {/* phones: their own picture, with our plate and measurements laid over the empty recess */}
        <div className="shapes-phone">
          <Image className="shapes-phone-bg" src="/shapes-mobile.webp" alt="" width={895} height={540} sizes="100vw" />
          <b className="shapes-phone-w">520 mm (width)</b>
          <Image className="shapes-phone-plate" src="/bcp-4df-standard.webp" alt="Standard 520 x 111 mm number plate in a bumper recess" width={1100} height={235} sizes="60vw" />
          <b className="shapes-phone-h">111 mm (height)</b>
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
          {["bcp-4df-standard", "bcp-4df-hex", "bcp-4df-oversized", "bcp-4df-japanese", "bcp-4df-moto"].map((n, i) => (
            <Image key={n} className={`pp pp-${i}`} src={`/${n}.webp`} alt="" width={800} height={300} sizes="14vw" />
          ))}
        </div>
        </div>
      </div>

      <div className="container shapes-detail">
        <ul>
          <li>
            <span className="sd-icon" aria-hidden="true">
              <RectangleHorizontal size={30} strokeWidth={1.7} />
            </span>
            <h3>A standard car recess</h3>
            <p>
              A 520 &times; 111 mm rectangle is our usual starting point. Measure the available flat area if the
            bumper has a lip or the plate sits inside a holder.
            </p>
          </li>
          <li>
            <span className="sd-icon" aria-hidden="true">
              <MoveHorizontal size={30} strokeWidth={1.7} />
            </span>
            <h3>A shorter registration</h3>
            <p>
              A shorter backing can take away empty space at the ends. Enter the complete registration, including
            its correct grouping, before choosing a length. The letters keep their proper size.
            </p>
          </li>
          <li>
            <span className="sd-icon" aria-hidden="true">
              <Hexagon size={30} strokeWidth={1.7} />
            </span>
            <h3>Angled ends</h3>
            <p>
              Our <Link href="/hex-number-plate">hex number plates</Link> change the outline of a single-line plate. Compare
            the two cuts and check where the corners sit against the bumper.
            </p>
          </li>
          <li>
            <span className="sd-icon" aria-hidden="true">
              <ArrowDownToLine size={30} strokeWidth={1.7} />
            </span>
            <h3>A deep recess on the tailgate</h3>
            <p>
              Our <Link href="/oversized-number-plate">oversized rear plates</Link> measure 533 &times; 152
            mm. You can order just the larger rear, or match it with a standard front.
            </p>
          </li>
          <li>
            <span className="sd-icon" aria-hidden="true">
              <Bike size={30} strokeWidth={1.7} />
            </span>
            <h3>An imported car or a bike</h3>
            <p>
              The <Link href="/japanese-import-number-plate">Japanese import format</Link> is a compact two-line
            option for a suitable vehicle. The <Link href="/motorcycle-number-plate">motorcycle plate</Link> is a yellow two-line rear. Each has its own
            dimensions and prices.
            </p>
          </li>
        </ul>
      </div>
    </section>
  );
}
