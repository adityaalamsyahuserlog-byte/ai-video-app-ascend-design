import { Reveal } from "./Reveal";
import { AnalyticsIcon, BoltIcon, GlobeIcon, LeadsIcon, ShieldIcon, WorkflowIcon } from "./icons";

const FEATURES = [
  { icon: WorkflowIcon, title: "Alur kerja jelas", desc: "Dari ide ke naskah, gaya video, sampai render final — dengan dua titik approval supaya kamu tetap pegang kendali." },
  { icon: AnalyticsIcon, title: "Transparan & terukur", desc: "Estimasi durasi sebelum render, riwayat naskah yang bisa direvert, dan status proses yang jelas di tiap tahap." },
  { icon: LeadsIcon, title: "BYOK, tanpa langganan", desc: "Pakai API key LLM-mu sendiri (maks. 10, auto-rotate). Biaya AI jadi milikmu, bukan biaya langganan bulanan." },
  { icon: BoltIcon, title: "Render cepat & aman", desc: "LLM hanya mengisi data JSON edit-spec yang tervalidasi — bukan kode yang dieksekusi — sebelum dirender jadi video." },
  { icon: ShieldIcon, title: "Akun terlindungi", desc: "Registrasi dengan kode aktivasi kriptografis, enkripsi API key di server, dan kontrol penuh di akunmu." },
  { icon: GlobeIcon, title: "Gaya video dapat tumbuh", desc: "Mulai dari preset bawaan seperti stickman dan whiteboard, lalu tambahkan gayamu sendiri seiring waktu." },
];

export function Features() {
  return (
    <section className="section features" id="features">
      <div className="section-head">
        <Reveal as="span" className="eyebrow">Semua dalam satu alur</Reveal>
        <Reveal as="h2" delay={80}>Satu platform untuk seluruh proses pembuatan video</Reveal>
        <Reveal as="p" delay={160}>
          Berhenti berpindah-pindah tools. {`Ascend`} menyatukan ide, naskah, gaya, dan render
          final jadi satu alur yang mudah diikuti.
        </Reveal>
      </div>
      <div className="feature-grid">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} className="card" delay={i * 90}>
            <div className="card-icon"><f.icon /></div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
