"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Menu, Phone, X } from "lucide-react";
import { SITE } from "@/lib/site";

/* Links point at the approved URLs from home.md */
const LINKS = [
  { label: "Shapes & Sizes", href: "/prices-and-ordering" },
  { label: "Documents", href: "/required-documents" },
  { label: "Delivery", href: "/delivery" },
  { label: "FAQs", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

/* "Number Plates" dropdown: the product pages */
const PRODUCTS = [
  {
    title: "By finish",
    items: [
      ["Printed", "/standard-number-plate"],
      ["3D Gel", "/3d-number-plate"],
      ["4D Acrylic", "/4d-number-plate"],
      ["5D / 4D Gel", "/5d-number-plate"],
      ["Bevel", "/bevel-number-plate"],
      ["Ghost", "/ghost-number-plate"],
    ],
  },
  {
    title: "By shape",
    items: [
      ["Short", "/short-number-plate"],
      ["Hex", "/hex-number-plate"],
      ["Short Hex", "/short-hex-number-plate"],
      ["Oversized Rear", "/oversized-number-plate"],
      ["Oversized Hex Rear", "/oversized-hex-number-plate"],
      ["Japanese Import", "/japanese-import-number-plate"],
      ["Motorcycle", "/motorcycle-number-plate"],
    ],
  },
];

function ProductLinks({ onPick }: { onPick: () => void }) {
  return (
    <>
      <div className="dd-cols">
        {PRODUCTS.map((group) => (
          <div key={group.title}>
            <p className="dd-title">{group.title}</p>
            <ul>
              {group.items.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} onClick={onPick}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Link href="/number-plates" className="dd-all" onClick={onPick}>
        All number plates and prices <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
      </Link>
    </>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false); /* desktop products dropdown */
  const [group, setGroup] = useState(false); /* the same list inside the phone menu */

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={`nav ${scrolled ? "nav-scrolled" : ""}`}>
      <div className="container nav-row">
        <Link href="/" className="brand" aria-label={`${SITE.brand} home`} onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <rect x="3" y="9" width="26" height="14" rx="3" stroke="currentColor" strokeWidth="2.2" />
              <path d="M8 19l3-6 3 6M9 17.4h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M18 13h5M18 19h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
          <span className="brand-text">
            Buy Custom
            <br />
            Plates UK
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main">
          <div
            className="dd"
            onPointerEnter={(e) => e.pointerType === "mouse" && setMenu(true)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setMenu(false)}
            onKeyDown={(e) => e.key === "Escape" && setMenu(false)}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenu(false)}
          >
            <button type="button" className="nav-link dd-button" aria-expanded={menu} aria-controls="products-menu" onClick={(e) => setMenu((v) => (e.detail && window.matchMedia("(hover: hover)").matches ? true : !v))}>
              Number Plates <ChevronDown size={16} strokeWidth={2.4} aria-hidden="true" />
            </button>
            <div id="products-menu" className="dd-panel" hidden={!menu}>
              <ProductLinks onPick={() => setMenu(false)} />
            </div>
          </div>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="nav-link">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="nav-phone" aria-label={`Call ${SITE.phone}`}>
            <Phone size={17} strokeWidth={2.2} aria-hidden="true" />
            <span>{SITE.phone}</span>
          </a>
          <a href="#plate-builder" className="btn nav-cta">
            Preview My Plates
            <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" className={`drawer ${open ? "drawer-open" : ""}`} hidden={!open}>
        <nav className="drawer-links" aria-label="Mobile">
          <button type="button" className="drawer-group" aria-expanded={group} onClick={() => setGroup((v) => !v)}>
            Number Plates <ChevronDown size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
          {group && (
            <div className="drawer-sub">
              <ProductLinks onPick={() => setOpen(false)} />
            </div>
          )}
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
        </nav>
        <a href="#plate-builder" className="btn drawer-cta" onClick={() => setOpen(false)}>
          Preview My Number Plates
          <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
        </a>
        <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="drawer-phone">
          <Phone size={18} aria-hidden="true" /> {SITE.phone}
        </a>
      </div>
    </header>
  );
}
