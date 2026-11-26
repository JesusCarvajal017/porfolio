import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/features/profile/data/profile";

const links = [
  { href: "#recorrido", label: "Recorrido" },
  { href: "#proyectos", label: "Proyectos" },
  { href: "#sobre-mi", label: "Sobre mí" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand" href="#inicio" aria-label="Ir al inicio">
        <span className="brand__mark">JC</span>
        <span className="brand__name">Jesús Carvajal</span>
      </Link>
      <nav className="site-nav" aria-label="Navegación principal">
        {links.map((link) => (
          <Link href={link.href} key={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
      <a className="header-contact" href={`mailto:${profile.email}`}>
        Hablemos <ArrowUpRight aria-hidden="true" size={15} />
      </a>
    </header>
  );
}
