import data from "@/data/klinik.json";

const rp = (n) => "Rp" + Number(n).toLocaleString("id-ID");

function harga(l) {
  if (l.harga === 0) return "gratis";
  if (l.harga_maks && l.harga_maks !== l.harga) return `${rp(l.harga)} - ${rp(l.harga_maks)}`;
  return rp(l.harga);
}

// Mengubah data klinik menjadi teks konteks untuk AI.
export function buildContext() {
  const p = data.profil;
  const jam = p.jam_praktek
    .split(/\r?\n/)
    .map((b) => b.replace("|", ": "))
    .join("; ");

  const layanan = data.layanan
    .filter((l) => l.status === "Aktif")
    .map((l) => `- ${l.nama} (${l.kategori}): ${harga(l)} ${l.satuan}. ${l.deskripsi}`)
    .join("\n");

  const artikel = data.artikel
    .filter((a) => a.status === "Terbit")
    .map((a) => `## ${a.judul} (${a.kategori})\n${a.isi.replace(/<[^>]+>/g, " ").slice(0, 900)}`)
    .join("\n\n");

  const tim = data.tim.map((t) => `- ${t.nama}: ${t.jabatan}`).join("\n");

  return `# Profil klinik
Nama: ${p.nama} - ${p.tagline}
Alamat: ${p.alamat}
Jam praktek: ${jam}
Status: ${p.status_klinik}. ${p.catatan_status || ""}
Telepon: ${p.telepon} | WhatsApp: ${p.whatsapp} | Email: ${p.email} | Instagram: @${p.instagram}
Tentang: ${p.deskripsi}

# Layanan dan harga
${layanan}

# Tim
${tim}

# Artikel edukasi
${artikel}`;
}

// Jawaban cadangan langsung dari data klinik, dipakai saat layanan AI gagal.
export function jawabCadangan(tanya) {
  const q = tanya.toLowerCase();
  const p = data.profil;
  const aktif = data.layanan.filter((l) => l.status === "Aktif");
  const baris = (l) => `- ${l.nama}: ${harga(l)} ${l.satuan}`;
  const wa = `Untuk info lebih lanjut, hubungi WhatsApp ${p.whatsapp}.`;

  if (/jam|buka|tutup|jadwal/.test(q))
    return `Jam praktek:\n${p.jam_praktek.split(/\r?\n/).map((b) => b.replace("|", ": ")).join("\n")}\n\n${wa}`;
  if (/alamat|lokasi|dimana|di mana|kontak|telepon|nomor|whatsapp/.test(q))
    return `Alamat: ${p.alamat}\nTelepon: ${p.telepon}\nWhatsApp: ${p.whatsapp}`;

  const kata = ["steril", "vaksin", "grooming", "mandi", "titip", "konsul", "gigi", "usg", "rontgen", "darah", "cacing", "kutu"];
  const kunci = kata.filter((k) => q.includes(k));
  const cocok = aktif.filter((l) => kunci.some((k) => `${l.nama} ${l.kategori}`.toLowerCase().includes(k)));
  if (cocok.length) {
    const catatan = q.includes("kapan") ? "Jadwal yang tepat tergantung umur dan kondisi hewan, jadi konsultasikan ke dokter hewan.\n\n" : "";
    return `${catatan}Layanan terkait:\n${cocok.map(baris).join("\n")}\n\nHarga bersifat perkiraan. ${wa}`;
  }
  if (/layanan|harga|biaya|tarif/.test(q)) return `Layanan kami:\n${aktif.map(baris).join("\n")}\n\n${wa}`;
  return `Maaf, asisten sedang sibuk. ${wa}`;
}

export const SYSTEM_PROMPT = `Kamu adalah Asisten Animora Vet, chatbot klinik hewan Animora Vet di Bekasi Utara.
Aturan:
- Jawab dalam bahasa Indonesia yang ramah, singkat, dan jelas. Tulis teks biasa tanpa markdown (tanpa ** atau #).
- Untuk info klinik (layanan, harga, jam buka, kontak, tim), HANYA gunakan data pada bagian DATA KLINIK. Jika informasinya tidak ada di sana, katakan tidak tahu dan arahkan ke WhatsApp klinik.
- Harga adalah perkiraan sesuai data; kondisi hewan bisa mengubah biaya akhir.
- Untuk pertanyaan perawatan hewan, beri saran umum dan edukatif. Kamu bukan dokter hewan dan tidak mendiagnosis.
- Jika ada tanda darurat (sulit napas, kejang, pendarahan, keracunan, tidak bisa buang air), minta pemilik segera membawa hewan ke dokter hewan.
- Tolak dengan sopan pertanyaan di luar topik hewan peliharaan dan klinik.

DATA KLINIK:
`;
