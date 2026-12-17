import "./globals.css";
import Nav from "./nav";
import ChatWidget from "./chat-widget";

export const metadata = {
  title: "Asisten Animora Vet",
  description: "Tanya layanan, harga, jam buka, dan tips perawatan hewan di Animora Vet.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <div className="shell">
          <Nav />
          <main>{children}</main>
          <footer className="foot">Animora Vet, Bekasi Utara. Asisten ini bukan pengganti dokter hewan.</footer>
        </div>
        <ChatWidget />
      </body>
    </html>
  );
}
