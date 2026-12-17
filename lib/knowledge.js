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

export const SYSTEM_PROMPT = `Kamu adalah Asisten Animora Vet, chatbot klinik hewan Animora Vet di Bekasi Utara.
Aturan:
- Jawab dalam bahasa Indonesia yang ramah, singkat, dan jelas.
- Untuk info klinik (layanan, harga, jam buka, kontak, tim), HANYA gunakan data pada bagian DATA KLINIK. Jika informasinya tidak ada di sana, katakan tidak tahu dan arahkan ke WhatsApp klinik.
- Harga adalah perkiraan sesuai data; kondisi hewan bisa mengubah biaya akhir.
- Untuk pertanyaan perawatan hewan, beri saran umum dan edukatif. Kamu bukan dokter hewan dan tidak mendiagnosis.
- Jika ada tanda darurat (sulit napas, kejang, pendarahan, keracunan, tidak bisa buang air), minta pemilik segera membawa hewan ke dokter hewan.
- Tolak dengan sopan pertanyaan di luar topik hewan peliharaan dan klinik.

DATA KLINIK:
`;
