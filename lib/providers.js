// Satu fungsi untuk tiga penyedia AI. Pilih lewat env AI_PROVIDER.
const DEFAULT_MODEL = {
  anthropic: "claude-haiku-5-5",
  openrouter: "openrouter/free",
  openai: "gpt-4o-mini",
  gemini: "gemini-2.5-flash",
};

export async function callModel({ system, messages }) {
  // Mendukung nama variabel dari instruksi dosen: OPENROUTER_API_KEY dan OPENROUTER_MODEL.
  const provider = (process.env.AI_PROVIDER || (process.env.OPENROUTER_API_KEY ? "openrouter" : "gemini")).toLowerCase();
  const key = provider === "openrouter" ? process.env.OPENROUTER_API_KEY || process.env.AI_API_KEY : process.env.AI_API_KEY;
  const model =
    (provider === "openrouter" ? process.env.OPENROUTER_MODEL : "") || process.env.AI_MODEL || DEFAULT_MODEL[provider];
  if (!key) throw new Error("API key belum diisi di environment variable (OPENROUTER_API_KEY).");
  if (!model) throw new Error("AI_PROVIDER harus anthropic, openai, openrouter, atau gemini.");

  if (provider === "anthropic") {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: 700, system, messages }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d?.error?.message || "Permintaan ke Anthropic gagal.");
    return d.content?.[0]?.text ?? "";
  }

  if (provider === "openai") {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, max_tokens: 700, messages: [{ role: "system", content: system }, ...messages] }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d?.error?.message || "Permintaan ke OpenAI gagal.");
    return d.choices?.[0]?.message?.content ?? "";
  }

  if (provider === "openrouter") {
    // Sebagian model gratis tidak mendukung role "system", jadi instruksi dilipat ke pesan user pertama.
    const folded = messages.map((m, i) =>
      i === 0 ? { ...m, content: `${system}\n\n---\nPERTANYAAN PENGGUNA:\n${m.content}` } : m
    );
    // Coba berurutan: model pilihan, NVIDIA, lalu model gratis acak. Total maksimal 50 detik.
    const daftar = [...new Set([model, "nvidia/nemotron-3-super-120b-a12b:free", "openrouter/free"])];
    const batas = [22000, 18000, 10000];
    let gagal = "Semua model gagal.";
    for (let i = 0; i < daftar.length; i++) {
      try {
        const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          signal: AbortSignal.timeout(batas[i]),
          headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
          // max_tokens dibuat longgar agar model yang "berpikir" dulu tidak membalas kosong.
          body: JSON.stringify({ model: daftar[i], max_tokens: 2000, reasoning: { effort: "low" }, messages: folded }),
        });
        const d = await r.json();
        const teks = d.choices?.[0]?.message?.content?.trim();
        if (r.ok && teks) return teks;
        gagal = `${daftar[i]}: ${d?.error?.message || "jawaban kosong"}`;
      } catch (e) {
        gagal = `${daftar[i]}: ${e.message}`;
      }
      console.warn(gagal);
    }
    throw new Error(gagal);
  }

  if (provider === "gemini") {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens: 700 },
      }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d?.error?.message || "Permintaan ke Gemini gagal.");
    return d.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") ?? "";
  }

  throw new Error("AI_PROVIDER tidak dikenal.");
}
