import Link from "next/link";
import { BRAND } from "@/config/brand";
import { Reveal } from "./Reveal";
import { ArrowIcon } from "./icons";

const NAV_LINKS = [
  { href: "#features", label: "Fitur" },
  { href: "#solutions", label: "Solusi" },
  { href: "#cta", label: "Paket" },
  { href: "/login", label: "Panduan" },
];
const LOGOS = ["Nimbus", "Pluma", "Citrus", "Spider", "Helod", "Vertx"];

export function Hero({ ctaHref }: { ctaHref: string }) {
  return (
    <header className="hero">
      <nav className="nav">
        <Link href="/" className="brand">
          <span className="brand-mark">▲</span>
          {BRAND.name}
        </Link>
        <div className="nav-links">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href}>{l.label}</a>
          ))}
        </div>
        <Link href="/register" className="btn btn-ghost">Daftar</Link>
      </nav>

      <div className="hero-inner">
        <Reveal as="h1" className="hero-title" delay={60}>
          Dari Ide ke Video,<br />Tanpa <em>Ribet</em>
        </Reveal>
        <Reveal as="p" className="hero-sub" delay={180}>
          Satu alur rapi dari keyword sampai video jadi — naskah, gaya animasi, caption, dan
          render final — memakai API key LLM milikmu sendiri.
        </Reveal>
        <Reveal className="hero-actions" delay={300}>
          <Link href={ctaHref} className="btn btn-primary">
            Mulai Gratis Sekarang <ArrowIcon />
          </Link>
          <a href="#features" className="btn btn-outline">Lihat Cara Kerjanya</a>
        </Reveal>
      </div>

      <Reveal className="logos" delay={420}>
        <p className="logos-label">Dipakai oleh kreator yang bergerak cepat</p>
        <div className="logos-row">
          {LOGOS.map((l) => (
            <span key={l} className="logo">{l}</span>
          ))}
        </div>
      </Reveal>
    </header>
  );
}
