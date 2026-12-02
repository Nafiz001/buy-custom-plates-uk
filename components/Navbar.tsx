"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, Phone, X } from "lucide-react";
import { SITE } from "@/lib/site";

/* Links point at the approved URLs from home.md */
const LINKS = [
  { label: "Plate Finishes", href: "/number-plates" },
  { label: "Shapes & Sizes", href: "/prices-and-ordering" },
  { label: "Documents", href: "/required-documents" },
  { label: "Delivery", href: "/delivery" },
  { label: "FAQs", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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
