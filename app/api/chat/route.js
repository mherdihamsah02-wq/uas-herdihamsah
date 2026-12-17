import { buildContext, SYSTEM_PROMPT } from "@/lib/knowledge";
import { callModel } from "@/lib/providers";

export const maxDuration = 30;

// Pembatas sederhana: 15 pesan per menit per IP (reset saat instance serverless baru).
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 15;
}

export async function POST(req) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon";
  if (limited(ip)) {
    return Response.json({ error: "Terlalu banyak pesan. Coba lagi sebentar lagi." }, { status: 429 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  // Ambil 10 pesan terakhir, batasi panjang, dan pastikan urutan mulai dari user.
  let messages = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.slice(0, 800) }))
    .slice(-10);
  while (messages.length && messages[0].role !== "user") messages.shift();

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return Response.json({ error: "Pesan kosong." }, { status: 400 });
  }

  try {
    const reply = await callModel({ system: SYSTEM_PROMPT + buildContext(), messages });
    return Response.json({ reply: reply || "Maaf, aku belum bisa menjawab. Coba tanyakan dengan cara lain." });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Asisten sedang bermasalah. Periksa API key dan pengaturan model." }, { status: 500 });
  }
}
