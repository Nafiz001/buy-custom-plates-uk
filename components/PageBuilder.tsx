"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { X } from "lucide-react";

const PlateBuilder = dynamic(() => import("./plate-builder/PlateBuilder"), {
  ssr: false,
  loading: () => <p className="pg-loading">Loading the plate builder...</p>,
});

/** Inner pages: every "#plate-builder" link opens the builder here, preset to the page's finish and shape. */
export default function PageBuilder({ finish, format, characters }: { finish?: string; format?: string; characters?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement | null)?.closest?.('a[href="#plate-builder"]')) return;
      e.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div id="plate-builder" ref={ref} className="pg-builder">
      {open && (
        <div className="container bld-wrap">
          <div className="bld-head">
            <button type="button" className="bld-back" onClick={() => setOpen(false)}>
              <X size={18} aria-hidden="true" /> Close
            </button>
            <h2 className="bld-title">
              Design Your <em>Number Plates</em>
            </h2>
          </div>
          <PlateBuilder initialStyle={finish} initialFormat={format} initialCharacters={characters} />
        </div>
      )}
    </div>
  );
}
