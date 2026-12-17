import data from "@/data/klinik.json";

export const metadata = { title: "Data klinik - Asisten Animora Vet" };

const rp = (n) => "Rp" + Number(n).toLocaleString("id-ID");

// Tahap olah data: agregasi dari data mentah (ETL sederhana).
function olah() {
  const aktif = data.layanan.filter((l) => l.status === "Aktif");
  const perKategori = {};
  for (const l of aktif) {
    const k = (perKategori[l.kategori] ||= { jumlah: 0, total: 0 });
    k.jumlah += 1;
    k.total += l.harga_maks || l.harga;
  }
  const kategori = Object.entries(perKategori)
    .map(([nama, v]) => ({ nama, jumlah: v.jumlah, rata: Math.round(v.total / v.jumlah) }))
    .sort((a, b) => b.jumlah - a.jumlah);

  const termahal = [...aktif].sort((a, b) => (b.harga_maks || b.harga) - (a.harga_maks || a.harga)).slice(0, 5);
  const berbayar = aktif.filter((l) => l.harga > 0);
  const termurah = [...berbayar].sort((a, b) => a.harga - b.harga)[0];

  const artikelKat = {};
  for (const a of data.artikel) artikelKat[a.kategori] = (artikelKat[a.kategori] || 0) + 1;

  return { aktif, kategori, termahal, termurah, artikelKat };
}

export default function Dashboard() {
  const { aktif, kategori, termahal, termurah, artikelKat } = olah();
  const maxJumlah = Math.max(...kategori.map((k) => k.jumlah));
  const maxHarga = Math.max(...termahal.map((l) => l.harga_maks || l.harga));

  return (
    <div>
      <div className="dash-head">
      <h1>Data klinik dalam angka</h1>
      <p className="lead">Ringkasan hasil olah data layanan, harga, dan artikel Animora Vet. Ringkasan inilah yang dipakai asisten sebagai bahan jawaban.</p>
      </div>

      <div className="grid">
        <div className="stat"><b>{aktif.length}</b><span>layanan aktif</span></div>
        <div className="stat"><b>{kategori.length}</b><span>kategori layanan</span></div>
        <div className="stat"><b>{data.artikel.length}</b><span>artikel edukasi</span></div>
        <div className="stat"><b>{termurah ? rp(termurah.harga) : "-"}</b><span>harga mulai terendah ({termurah?.nama})</span></div>
      </div>

      <section className="panel">
        <h2>Jumlah layanan per kategori</h2>
        {kategori.map((k) => (
          <div className="row" key={k.nama}>
            <span>{k.nama}</span>
            <div className="bar"><i style={{ width: `${(k.jumlah / maxJumlah) * 100}%` }} /></div>
            <em>{k.jumlah} layanan</em>
          </div>
        ))}
      </section>

      <section className="panel">
        <h2>Lima layanan dengan biaya tertinggi</h2>
        {termahal.map((l) => (
          <div className="row" key={l.nama}>
            <span>{l.nama}</span>
            <div className="bar"><i style={{ width: `${((l.harga_maks || l.harga) / maxHarga) * 100}%` }} /></div>
            <em>{rp(l.harga_maks || l.harga)}</em>
          </div>
        ))}
      </section>

      <section className="panel">
        <h2>Rata-rata biaya per kategori</h2>
        <div className="scroll">
          <table>
            <thead><tr><th>Kategori</th><th>Jumlah layanan</th><th>Rata-rata biaya (batas atas)</th></tr></thead>
            <tbody>
              {kategori.map((k) => (
                <tr key={k.nama}><td>{k.nama}</td><td>{k.jumlah}</td><td>{rp(k.rata)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2>Artikel per kategori</h2>
        <div className="scroll">
          <table>
            <tbody>
              {Object.entries(artikelKat).map(([k, n]) => (
                <tr key={k}><td>{k}</td><td>{n} artikel</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
