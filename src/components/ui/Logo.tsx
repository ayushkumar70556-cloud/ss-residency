import Link from "next/link";
import Image from "next/image";

/** Official SS Residency logo (public/images/logo-*.webp). Used everywhere a logo/monogram appears. */
export function Monogram({ className = "h-11 w-11", priority = false }: { className?: string; priority?: boolean; color?: string }) {
  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      <Image src="/images/logo-512.webp" alt="" fill sizes="160px" className="rounded-full object-contain" priority={priority} />
    </span>
  );
}

/** Brand lock-up used in header & footer (styles: .brand/.bn/.bs in globals.css). */
export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="SS Residency Holiday Homes, home">
      <Image src="/images/logo-192.webp" alt="SS Residency logo" width={54} height={54} priority />
      <span>
        <span className="bn">SS Residency</span>
        <span className="bs">HOLIDAY HOMES</span>
      </span>
    </Link>
  );
}
