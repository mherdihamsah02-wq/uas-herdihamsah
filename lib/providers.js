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
    // Model gratis dipilih acak oleh OpenRouter dan sebagian tidak mendukung role "system",
    // jadi instruksi dilipat ke pesan user pertama.
    const folded = messages.map((m, i) =>
      i === 0 ? { ...m, content: `${system}\n\n---\nPERTANYAAN PENGGUNA:\n${m.content}` } : m
    );
    const kirim = () => fetch("https://openrouter.ai/api/v1/chat/completions", {
      signal: AbortSignal.timeout(25000), // batasi 25 detik per percobaan
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, max_tokens: 700, messages: folded }),
    });
    // Model gratis kadang lambat atau penuh: coba sekali lagi (dapat model lain).
    let r = await kirim().catch(() => null);
    if (!r?.ok) r = await kirim();
    const d = await r.json();
    if (!r.ok) throw new Error(d?.error?.message || "Permintaan ke OpenRouter gagal.");
    return d.choices?.[0]?.message?.content ?? "";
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
