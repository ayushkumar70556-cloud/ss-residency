import Link from "next/link";
import { Monogram } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-forest px-6 text-center text-ivory">
      <Monogram className="h-24 w-24" />
      <h1 className="mt-8 text-5xl md:text-6xl">Page not found</h1>
      <p className="mt-4 max-w-md text-ivory/70">The page you were looking for doesn&apos;t exist or has moved.</p>
      <Link href="/" className="btn-gold mt-10">Return Home</Link>
    </main>
  );
}
