"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Move, RotateCw } from "lucide-react";
import { profile } from "@/features/profile/data/profile";

const HeroScene = dynamic(
  () => import("@/features/hero/components/HeroScene").then((module) => module.HeroScene),
  { ssr: false },
);

export function Hero() {
  const [flipSignal, setFlipSignal] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const visualSlotRef = useRef<HTMLDivElement>(null);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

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

      {/* Layout slot that anchors the lanyard on desktop & mobile without clipping drag motion */}
      <div
        ref={visualSlotRef}
        className="hero__visual"
        aria-label="Carnet 3D colgante e interactivo de Jesús Fernando Carvajal"
      >
        <div className="hero-visual__atmosphere" aria-hidden="true" />
        <div className="hero-lanyard-anchor" aria-hidden="true" />

        <div
          className={`hero-portrait-fallback${sceneReady ? " hero-portrait-fallback--hidden" : ""}`}
          aria-hidden={sceneReady}
        >
          <Image
            src="/profile-cutout.png"
            alt="Jesús Fernando Carvajal, tecnólogo en análisis y desarrollo de software"
            fill
            priority
            sizes="(max-width: 650px) 90vw, (max-width: 900px) 45vw, 620px"
          />
        </div>

        <div className="hero-stage-hud">
          <div className="hero-badge-controls">
            <span className="hero-stage-hint" aria-hidden="true">
              <Move size={11} />
              <span>ARRASTRA EL CARNET</span>
            </span>
            <span className="hero-badge-divider" aria-hidden="true" />
            <button
              type="button"
              className="hero-flip-btn"
              onClick={() => setFlipSignal((n) => n + 1)}
              aria-label="Girar carnet 180 grados para ver el reverso"
            >
              <RotateCw size={11} aria-hidden="true" />
              <span>Voltear</span>
            </button>
          </div>
        </div>
      </div>

      {/* Full-width WebGL lanyard layer: lets the badge stretch smoothly across the entire landing hero */}
      <HeroScene flipSignal={flipSignal} slotRef={visualSlotRef} onReady={handleSceneReady} />
    </section>
  );
}
