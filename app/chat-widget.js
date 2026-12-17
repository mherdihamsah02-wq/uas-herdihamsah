"use client";
import { useEffect, useRef, useState } from "react";
import Logo from "./logo";

const SARAN = [
  "Berapa biaya steril kucing betina?",
  "Jam buka hari Jumat?",
  "Kapan anjing perlu divaksin?",
  "Layanan apa saja yang ada?",
];
const SAPA = { role: "assistant", content: "Halo! Aku Asisten Animora Vet. Tanyakan soal layanan, harga, jam buka, atau tips merawat hewan peliharaanmu." };

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([SAPA]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);
  const msgsRef = useRef(msgs);
  msgsRef.current = msgs;

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy, open]);

  async function kirim(teks) {
    const isi = (teks ?? input).trim();
    if (!isi || busy) return;
    const next = [...msgsRef.current, { role: "user", content: isi }];
    setMsgs(next);
    setInput("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      // Server bisa membalas teks biasa (mis. timeout), jadi jangan langsung dianggap JSON.
      const data = await res.json().catch(() => ({ error: "Asisten terlalu lama merespons. Coba kirim lagi." }));
      if (res.ok && !data.reply) throw new Error(data.error || "Terjadi kesalahan.");
      if (!res.ok) throw new Error(data.error || "Terjadi kesalahan.");
      setMsgs([...next, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // Tombol di halaman lain bisa membuka bubble (dan langsung mengirim pertanyaan).
  useEffect(() => {
    const handler = (e) => {
      setOpen(true);
      if (e.detail?.pesan) kirim(e.detail.pesan);
    };
    window.addEventListener("buka-chat", handler);
    return () => window.removeEventListener("buka-chat", handler);
  });

  return (
    <>
      {open && (
        <section className="widget" role="dialog" aria-label="Chat dengan Asisten Animora Vet">
          <div className="chat-head">
            <span className="avatar"><Logo size={26} /></span>
            <div className="grow">
              <b>Asisten Animora Vet</b>
              <span>Menjawab berdasarkan data klinik</span>
            </div>
            <button type="button" className="x" onClick={() => setOpen(false)} aria-label="Tutup chat">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>

          <div className="log" role="log" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={"msg " + (m.role === "user" ? "me" : "bot")}>{m.content}</div>
            ))}
            {busy && <div className="typing">Asisten sedang mengetik...</div>}
            {error && <div className="msg err">{error}</div>}
            <div ref={endRef} />
          </div>

          {msgs.length === 1 && (
            <div className="chips">
              {SARAN.map((s) => (
                <button key={s} type="button" className="chip" onClick={() => kirim(s)}>{s}</button>
              ))}
            </div>
          )}

          <div className="composer">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && kirim()}
              placeholder="Tulis pertanyaanmu"
              maxLength={500}
              aria-label="Pertanyaan"
            />
            <button type="button" onClick={() => kirim()} disabled={busy || !input.trim()}>Kirim</button>
          </div>
          <a className="wa-link" href="https://wa.me/6287886798928" target="_blank" rel="noopener noreferrer">
            Butuh bantuan langsung? Hubungi lewat WhatsApp
          </a>
        </section>
      )}

      <button type="button" className="bubble" onClick={() => setOpen((o) => !o)} aria-label={open ? "Tutup chat" : "Buka chat asisten"} aria-expanded={open}>
        {open ? (
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" /></svg>
        )}
      </button>
    </>
  );
}
