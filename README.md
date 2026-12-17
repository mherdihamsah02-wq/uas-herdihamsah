# Asisten Animora Vet

Chatbot tanya jawab klinik hewan (Next.js) yang menjawab dari data Animora Vet,
plus halaman `/dashboard` berisi ringkasan olah data.

## Jalankan lokal
1. `npm install`
2. Salin `.env.example` jadi `.env.local`, isi `AI_PROVIDER` dan `AI_API_KEY`
3. `npm run dev` lalu buka http://localhost:3000

## Deploy ke Vercel
1. Push ke GitHub (pastikan `.env.local` tidak ikut).
2. Di Vercel: Add New > Project > import repo ini.
3. Settings > Environment Variables: isi `AI_PROVIDER`, `AI_API_KEY`, (opsional) `AI_MODEL`.
4. Deploy. Kalau mengubah env setelahnya, lakukan Redeploy.

## Memperbarui data klinik
Di project Laravel: `php artisan snapshot:export`, lalu ubah `database/snapshot.json`
menjadi `data/klinik.json` (field yang dipakai: profil, layanan, artikel, tim).
