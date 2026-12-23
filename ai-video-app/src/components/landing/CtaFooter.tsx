import Link from "next/link";
import { BRAND } from "@/config/brand";
import { Reveal } from "./Reveal";
import { ArrowIcon } from "./icons";

const FOOTER_COLS = [
  { title: "Produk", links: ["Fitur", "Solusi", "Paket"] },
  { title: "Perusahaan", links: ["Tentang", "Karier", "Blog"] },
  { title: "Legal", links: ["Privasi", "Ketentuan", "Keamanan"] },
];

export function CtaFooter({ ctaHref }: { ctaHref: string }) {
  return (
    <section className="section cta" id="cta">
      <div className="cta-card">
        <Reveal as="span" className="eyebrow" delay={60}>Siap kapan saja</Reveal>
        <Reveal as="h2" delay={140}>Mulai buat video AI pertamamu hari ini</Reveal>
        <Reveal as="p" delay={220}>
          Daftar dalam hitungan menit pakai kode aktivasi. Tanpa kartu kredit, tanpa langganan
          bulanan — kamu hanya butuh API key LLM milikmu sendiri.
        </Reveal>
        <Reveal className="hero-actions" delay={300}>
          <Link href={ctaHref} className="btn btn-primary">Mulai Gratis Sekarang <ArrowIcon /></Link>
          <a href="mailto:hello@example.com" className="btn btn-outline">Hubungi Kami</a>
        </Reveal>
      </div>

      <footer className="footer">
        <div className="footer-brand">
          <div className="brand">
            <span className="brand-mark">▲</span>
            {BRAND.name}
          </div>
          <p>Pusat kendali pembuatan video AI untuk kreator yang ingin bergerak cepat.</p>
        </div>
        <div className="footer-cols">
          {FOOTER_COLS.map((col) => (
            <div key={col.title} className="footer-col">
              <h4>{col.title}</h4>
              {col.links.map((l) => <a key={l} href="#">{l}</a>)}
            </div>
          ))}
        </div>
      </footer>
      <p className="copyright">© {new Date().getFullYear()} {BRAND.name}. Dibangun di antara bintang.</p>
    </section>
  );
}
