"use client";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { Monogram } from "./Logo";

/** next/image with graceful branded fallback + optional "Representative image" tag. */
export default function SmartImage({ representative = false, className = "", ...props }: ImageProps & { representative?: boolean }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-forest to-forest-900" role="img" aria-label={String(props.alt)}>
          <Monogram className="h-16 w-16 opacity-70" />
        </div>
      ) : (
        <Image
          {...props}
          className={`${className} transition-[opacity,filter] duration-1000 ${loaded ? "opacity-100 blur-0" : "opacity-0 blur-sm"}`}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
      {!loaded && !failed && <div className="absolute inset-0 animate-pulse bg-forest/10" aria-hidden />}
      {representative && (
        <span className="pointer-events-none absolute bottom-2 right-2 z-[2] bg-charcoal/55 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.16em] text-white/90 backdrop-blur-sm">
          Representative image
        </span>
      )}
    </>
  );
}
