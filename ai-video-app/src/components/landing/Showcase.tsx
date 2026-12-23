import { Reveal } from "./Reveal";
import { ArrowIcon } from "./icons";

const BARS = [62, 88, 47, 95, 71, 80, 58];
const ROWS = [
  { label: "Ide masuk", pct: 90 },
  { label: "Naskah disetujui", pct: 72 },
  { label: "Sedang dirender", pct: 48 },
  { label: "Selesai & diunduh", pct: 34 },
];
const STATS = [
  { value: "3.4×", label: "Lebih cepat dari edit manual" },
  { value: "92%", label: "Naskah disetujui di percobaan pertama" },
  { value: "10", label: "Video maksimal per hari per akun" },
  { value: "500MB", label: "Kuota penyimpanan per akun" },
];

export function Showcase() {
  return (
    <section className="section showcase" id="solutions">
      <div className="showcase-grid">
        <div className="showcase-copy">
          <Reveal as="span" className="eyebrow">Dibangun untuk momentum</Reveal>
          <Reveal as="h2" delay={90}>Pantau seluruh proses video secara real-time</Reveal>
          <Reveal as="p" delay={180}>
            Setiap tahap, setiap status, setiap antrian — terlihat jelas. {`Ascend`} memberi kamu
            kendali untuk melihat apa yang sedang berjalan dan menindaklanjutinya langsung.
          </Reveal>
          <Reveal delay={270}>
            <a href="#cta" className="btn btn-primary">Jelajahi platform <ArrowIcon /></a>
          </Reveal>
        </div>

        <Reveal className="dashboard" delay={160}>
          <div className="dash-top">
            <span>Antrian Render · Hari Ini</span>
            <span className="dash-live">Live</span>
          </div>
          <div className="dash-bars">
            {BARS.map((h, i) => (
              <div key={i} className="dash-bar" style={{ "--h": `${h}%`, "--d": `${i * 90}ms` } as React.CSSProperties} />
            ))}
          </div>
          <div className="dash-rows">
            {ROWS.map((r) => (
              <div key={r.label} className="dash-row">
                <span>{r.label}</span>
                <div className="dash-track">
                  <div className="dash-fill" style={{ "--w": `${r.pct}%` } as React.CSSProperties} />
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="stats">
        {STATS.map((s, i) => (
          <Reveal key={s.label} className="stat" delay={i * 80}>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
