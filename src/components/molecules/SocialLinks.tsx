import { ArrowUpRight, Code2, Mail } from "lucide-react";
import { profile } from "@/features/profile/data/profile";

export function SocialLinks() {
  return (
    <div className="social-links">
      <a href={`mailto:${profile.email}`}>
        <Mail size={16} aria-hidden="true" /> Correo
      </a>
      <a href={profile.linkedin} target="_blank" rel="noreferrer">
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14Zm-11.7 7.1H4.8V19h2.5v-8.9ZM6.05 5.7a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9ZM19.2 13c0-2.68-1.43-3.93-3.34-3.93a2.9 2.9 0 0 0-2.62 1.44v-1.23h-2.5V19h2.5v-4.8c0-1.27.24-2.5 1.81-2.5 1.55 0 1.57 1.45 1.57 2.59V19h2.5l.08-6Z" />
        </svg>
        LinkedIn
        <ArrowUpRight size={13} aria-hidden="true" />
      </a>
      <span className="social-links__github" aria-label="Enlace a GitHub pendiente">
        <Code2 size={16} aria-hidden="true" /> GitHub (próximamente)
      </span>
    </div>
  );
}
