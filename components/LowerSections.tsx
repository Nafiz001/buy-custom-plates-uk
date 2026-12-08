import Image from "next/image";
import Link from "next/link";
import { SITE, gbp } from "@/lib/site";

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/* 09 - copy verbatim from home.md */
export function PrivateRegSection() {
  return (
    <section className="scene priv" id="private-registration" aria-labelledby="priv-title">
      <div className="scene-in">
        <div className="scene-copy priv-copy">
          <h2 id="priv-title" className="sec-title">
            Ordering Plates For A <em>Private Registration</em>
          </h2>
          <p>
            If you already own the rights to a private registration, we can make the plates that display it. You arrange assignment through DVLA before
            displaying that number on your vehicle. Our prices cover manufacture of the physical plates. We don&rsquo;t sell registration rights or handle transfers.
          </p>
          <p>
            For road-use plates we need original evidence of your name and address and your right to the registration. A driving licence showing your current
            address and the relevant V5C are a common combination. A V750 or V778 can provide entitlement evidence for a private number. We explain the documents
            before supply.
          </p>
          <ul className="chips" aria-label="Documents">
            {["Driving licence", "V5C", "V750", "V778"].map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="priv-links">
            <Link className="glass-link glass" href="/required-documents">
              Check Accepted Documents <Arrow />
            </Link>
            <a className="glass-link glass" href="https://www.gov.uk/displaying-number-plates/getting-number-plates-made-up" target="_blank" rel="noopener noreferrer">
              Official GOV.UK List <Arrow />
            </a>
          </div>
        </div>
        <div className="priv-phone" aria-hidden="true">
          <Image src="/docs-mobile.webp" alt="" width={895} height={810} sizes="100vw" />
          <Image className="priv-phone-plate" src="/plate-white.webp" alt="" width={1800} height={443} sizes="70vw" />
        </div>
        <div className="scene-art priv-art">
          <Image src="/docs-art.webp" alt="" fill sizes="100vw" />
          <Image className="docs-plate" src="/plate-white.webp" alt="" width={900} height={222} sizes="30vw" />
        </div>
      </div>
    </section>
  );
}

/* 10 - who makes your plates */
const Ico = ({ d }: { d: string }) => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function MakerSection() {
  return (
    <section className="scene maker" id="who-makes-your-plates" aria-labelledby="maker-title">
      <div className="scene-in">
        <div className="scene-art maker-art">
          <Image src="/workshop.webp" alt="A plate maker holding a finished number plate in the Ilford workshop" fill sizes="100vw" />
          <span className="maker-beige" aria-hidden="true" />
          <span className="maker-note">Made in our workshop</span>
          <span className="maker-inset" aria-hidden="true">
            <Image src="/plate-yellow.webp" alt="" width={900} height={222} sizes="24vw" />
          </span>
        </div>
        <div className="maker-panel glass">
          <h2 id="maker-title" className="sec-title">
            Who Makes Your <em>Custom Plates?</em>
          </h2>
          <p>
            Buy Custom Plates is a trading name of {SITE.company}, the company behind Plate-Maker and ReplacementPlates.
          </p>
          <p>We are experienced number plate sellers and a DVLA-registered supplier.</p>
          <p>Our workshop makes plates in Ilford.</p>
          <ul className="maker-facts">
            <li>
              <Ico d="M4 21V5l8-3v19M12 9h8v12M8 8h.01M8 12h.01M8 16h.01M16 13h.01M16 17h.01M2 21h20" />
              <span>Registered number plate supplier ID <b>{SITE.supplierId}</b></span>
            </li>
            <li>
              <Ico d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" />
              <span>Company number <b>{SITE.companyNumber}</b></span>
            </li>
            <li className="maker-call">
              <Ico d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
              <span>
                Fit question? Call <a href="tel:+442035766603"><b>{SITE.phone}</b></a> with the width and height of the recess and the side you&rsquo;re replacing.
              </span>
            </li>
          </ul>
        </div>
        <ul className="delivery-strip">
          <li>
            <Ico d="M12 6c4 0 7 1 7 2.5S16 11 12 11 5 10 5 8.5 8 6 12 6zM5 8.5v4C5 14 8 15 12 15s7-1 7-2.5v-4M5 12.5v4C5 18 8 19 12 19s7-1 7-2.5v-4" />
            <span>
              {gbp(12.45)} printed single sent by First Class: delivery adds {gbp(3)} and the total is <b>{gbp(15.45)}</b>
            </span>
          </li>
          <li>
            <Ico d="M3 5h18v6H3zM3 13h18v6H3z" />
            <span>
              {gbp(24.95)} printed pair: free First Class delivery in Great Britain
            </span>
          </li>
          <li>
            <Ico d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
            <span>Appointment-only collection through the rear entrance on Castle View Gardens at our Ilford base</span>
          </li>
        </ul>
      </div>
    </section>
  );
}

const FAQ = [
  { q: "Can I buy a front plate on its own?", a: "Yes. Select front, then choose your finish. The £12.45 starting price buys one white, standard-size printed plate. Select rear for a yellow single at the same price." },
  { q: "Can I change the spacing to spell a word?", a: "A road-use plate must display the assigned registration with the correct grouping, spacing and character style. You can change the finish or choose a suitable backing while keeping the registration as assigned." },
  { q: "Does a 3D preview mean I have ordered 3D gel?", a: "The preview is available when you design your plates. The named finish in your basket determines what we make. Choose Printed for a flat face, 3D Gel for a rounded face or 4D Acrylic for a flat-topped raised character." },
  { q: "What if I notice a mistake after ordering?", a: "Call us promptly with your order details. You can cancel for a full refund before production starts. Once a personalised plate is in production, changing your mind is treated differently from a fault or an error on our part. Your rights for faulty or misdescribed goods still apply." },
];

/* 11 - before you order */
export function BeforeSection() {
  return (
    <section className="before" id="before-you-order" aria-labelledby="before-title">
      <div className="container">
        <h2 id="before-title" className="sec-title before-title">
          Before You <em>Order</em>
        </h2>
      </div>
      <div className="container before-grid">
        <div className="collect glass">
          <div className="collect-img">
            <Image src="/premises.webp" alt="The rear collection entrance on Castle View Gardens" fill sizes="(min-width: 1024px) 40vw, 100vw" />
          </div>
          <div className="collect-body">
            <h3>Appointment-Only Collection In Ilford</h3>
            <p>
              Arrange collection from our Ilford operational base by calling <a href="tel:+442035766603"><strong>{SITE.phone}</strong></a> or <Link href="/contact">contacting us</Link>. The
              registered address is <strong>242 Eastern Avenue, Ilford, IG4 5AB</strong>. For your appointment, use the <strong>rear collection entrance on Castle View Gardens</strong>. It is the
              rear access to the same premises.
            </p>
            <p>
              Please wait for confirmation that your plates are ready and your appointment is arranged before travelling. Use the Castle View Gardens entrance for
              collection and follow the access instructions sent with your confirmation. Have the documents requested for your order ready.
            </p>
            <p className="collect-links">
              <Link href="/required-documents">Documents and verification</Link> &middot; <Link href="/delivery">Delivery and collection</Link>
            </p>
          </div>
        </div>

        <div className="faq">
          <div className="faq-list glass">
            {FAQ.map((f, i) => (
              <details key={f.q} className="faq-item glass" name="home-faq" open={i === 0}>
                <summary>
                  <span>{f.q}</span>
                  <svg className="faq-chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <a className="sec-cta" href="#plate-builder">
            Enter My Registration And Choose A Finish <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}

/* Reviews, related pages and footer - home.md */
const RELATED: [string, string][] = [
  ["Compare custom plate styles and prices", "/number-plates"],
  ["Custom short number plates", "/short-number-plate"],
  ["Custom hex number plates", "/hex-number-plate"],
  ["Custom short hex number plates", "/short-hex-number-plate"],
  ["Oversized rear number plates", "/oversized-number-plate"],
  ["Oversized hex rear number plates", "/oversized-hex-number-plate"],
  ["Japanese import number plates", "/japanese-import-number-plate"],
  ["Custom motorcycle number plates", "/motorcycle-number-plate"],
  ["Custom number plates in London", "/locations/london"],
  ["Prices and how ordering works", "/prices-and-ordering"],
];

const FOOT: [string, string][] = [
  ["About", "/about"], ["Contact", "/contact"], ["Documents", "/required-documents"], ["Delivery", "/delivery"], ["Returns", "/returns"], ["Warranty", "/warranty"],
  ["Terms", "/terms"], ["Privacy", "/privacy"], ["Cookies", "/cookies"], ["FAQs", "/faq"], ["Complaints", "/complaints"],
  ["Fitting guide", "/how-to-measure-and-fit-number-plates"], ["Prices", "/prices-and-ordering"],
];

export function ReviewsRelated() {
  return (
    <section className="rev" id="reviews" aria-labelledby="rev-title">
      <div className="container">
        <div className="rev-card glass">
          <h2 id="rev-title" className="sec-title">
            Reviews For The Company Behind <em>Buy Custom Plates</em>
          </h2>
          <p>
            Buy Custom Plates is operated by <strong>{SITE.company}</strong>. Read customers&rsquo; feedback about the company, including orders placed directly and through
            its websites.
          </p>
          <a className="sec-cta" href="https://www.facebook.com/share/1BkdeUdT3c/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer">
            View The Company&rsquo;s Facebook Profile <Arrow />
          </a>
        </div>

        <h2 className="related-title">Related Pages</h2>
        <ul className="related">
          {RELATED.map(([t, h]) => (
            <li key={h}>
              <Link className="glass" href={h}>{t}</Link>
            </li>
          ))}
        </ul>
        <ul className="related related-2">
          {(
            [
              ["Documents", "/required-documents"],
              ["Delivery", "/delivery"],
              ["Warranty", "/warranty"],
              ["Returns", "/returns"],
              ["Contact", "/contact"],
            ] as [string, string][]
          ).map(([t, h]) => (
            <li key={h}>
              <Link className="glass" href={h}>{t}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="foot">
      <div className="container foot-row">
        <p className="foot-brand">
          <strong>Buy Custom Plates UK</strong>
          <span>{SITE.company} &middot; Company no. {SITE.companyNumber} &middot; DVLA supplier ID {SITE.supplierId}</span>
        </p>
        <nav aria-label="Footer">
          <ul>
            {FOOT.map(([t, h]) => (
              <li key={t}>
                <Link href={h}>{t}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
