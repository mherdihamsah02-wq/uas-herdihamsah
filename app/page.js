"use client";

const SARAN = [
  "Berapa biaya steril kucing betina?",
  "Jam buka hari Jumat?",
  "Kapan anjing perlu divaksin?",
  "Layanan apa saja yang ada?",
];

function bukaChat(pesan) {
  window.dispatchEvent(new CustomEvent("buka-chat", { detail: { pesan } }));
}

export default function Home() {
  return (
    <div className="hero">
      <div>
        <h1>Tanya apa saja soal Animora Vet</h1>
        <p className="lead">
          Layanan, harga, jam buka, sampai tips merawat hewan kesayangan. Jawabannya diambil dari data klinik,
          bukan karangan.
        </p>

        <div className="cta">
          <button type="button" className="btn coral" onClick={() => bukaChat()}>Mulai tanya asisten</button>
          <a className="btn ghost" href="/dashboard">Lihat data klinik</a>
        </div>

        <div className="try">
          <span>Coba tanyakan:</span>
          <div className="chips-inv">
            {SARAN.map((s) => (
              <button key={s} type="button" className="chip-inv" onClick={() => bukaChat(s)}>{s}</button>
            ))}
          </div>
        </div>
        <p className="note">Klik bubble di pojok kanan bawah kapan saja untuk membuka chat. Untuk kondisi darurat, segera bawa hewanmu ke klinik.</p>
      </div>

      <div className="arch" aria-hidden="true">
        <img src="/klinik.jpg" alt="" width="600" height="900" />
      </div>
    </div>
  );
}
