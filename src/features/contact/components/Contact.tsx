import Link from "next/link";
import { ArrowDown, ArrowUpRight, Mail, Phone } from "lucide-react";
import { profile } from "@/features/profile/data/profile";
import { SocialLinks } from "@/components/molecules/SocialLinks";

export function Contact() {
  return (
    <footer className="contact section-shell" id="contacto">
      <p className="eyebrow">
        <span className="eyebrow__index">05</span> EL PRÓXIMO CAPÍTULO
      </p>
      <h2>
        ¿Construimos
        <br />
        algo <span className="text-accent">bueno?</span>
      </h2>
      <p className="contact__copy">
        Siempre abierto a conversar sobre ideas, productos y nuevos retos.
      </p>
      <Link className="button button--primary contact__cta" href={`mailto:${profile.email}`}>
        Escríbeme <ArrowUpRight size={17} aria-hidden="true" />
      </Link>
      <div className="contact__details">
        <a href={`mailto:${profile.email}`}>
          <Mail size={15} aria-hidden="true" /> {profile.email}
        </a>
        <a href={profile.phoneHref}>
          <Phone size={15} aria-hidden="true" /> {profile.phone}
        </a>
      </div>
      <div className="contact__bottom">
        <SocialLinks />
        <a className="back-to-top" href="#inicio">
          Volver arriba <ArrowDown size={14} aria-hidden="true" />
        </a>
      </div>
      <div className="contact__copyright">
        <span>DISEÑADO Y CONSTRUIDO CON CURIOSIDAD.</span>
        <span>© {new Date().getFullYear()} JESÚS CARVAJAL</span>
      </div>
    </footer>
  );
}
