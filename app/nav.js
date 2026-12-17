"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./logo";

const LINKS = [
  { href: "/", label: "Tanya asisten" },
  { href: "/dashboard", label: "Data klinik" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <header className="nav">
      <Link href="/" className="brand">
        <span className="brand-mark"><Logo /></span>
        <span className="brand-name">Animora Vet</span>
      </Link>
      <nav aria-label="Menu utama">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={path === l.href ? "on" : ""} aria-current={path === l.href ? "page" : undefined}>
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
