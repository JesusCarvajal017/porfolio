"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { profile } from "@/features/profile/data/profile";

const HeroScene = dynamic(
  () => import("@/features/hero/components/HeroScene").then((module) => module.HeroScene),
  { ssr: false },
);

export function Hero() {
  return (
    <section className="hero section-shell" id="inicio">
      <div className="hero__copy">
        <p className="eyebrow">
          <span className="status-dot" />
          DESARROLLADOR DE SOFTWARE <span className="eyebrow__index">· HUILA, CO</span>
        </p>
        <h1>
          Ideas que
          <br />
          se convierten
          <br />
          en <span className="text-accent">experiencias.</span>
        </h1>
        <p className="hero__intro">{profile.introduction}</p>
        <div className="hero__actions">
          <Link className="button button--primary" href="#recorrido">
            Conoce mi recorrido <ArrowDown size={16} aria-hidden="true" />
          </Link>
          <Link className="text-link" href="#proyectos">
            Ver proyectos <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="hero__meta">
          <span>WEB · SOFTWARE · EXPERIENCIAS 3D</span>
          <span>SCROLL PARA EXPLORAR ↓</span>
        </div>
      </div>
      <div className="hero__visual" aria-label="Retrato de Jesús con composición 3D">
        <HeroScene />
        <div className="hero-portrait">
          <div className="hero-portrait__halo" aria-hidden="true" />
          <Image
            src="/profile-cutout.png"
            alt="Jesús Fernando Carvajal, desarrollador de software"
            fill
            priority
            sizes="(max-width: 650px) 90vw, (max-width: 900px) 45vw, 620px"
          />
        </div>
      </div>
    </section>
  );
}
