"use client";

import { useRef } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Code2 } from "lucide-react";
import { projects } from "@/features/projects/data/projects";
import { SectionHeading } from "@/components/atoms/SectionHeading";
import { Tag } from "@/components/atoms/Tag";

export function ProjectCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);

  function move(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(".project-card");
    if (!card) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 20;
    track.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: "smooth" });
  }

  return (
    <section className="projects section-shell" id="proyectos">
      <div className="projects__heading">
        <SectionHeading
          index="02"
          eyebrow="Selección de proyectos"
          title="Trabajo que merece una historia."
          description="Cada proyecto tiene su propio reto. Aquí pronto encontrarás el contexto, las decisiones y el resultado."
          light
        />
        <div className="carousel-controls" aria-label="Controles del carrusel">
          <button type="button" onClick={() => move(-1)} aria-label="Proyecto anterior">
            <ArrowLeft size={18} />
          </button>
          <button type="button" onClick={() => move(1)} aria-label="Proyecto siguiente">
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
      <p className="projects__notice">
        <span className="status-dot" />
        CONTENIDO DE DEMOSTRACIÓN · REEMPLAZAR CON TUS PROYECTOS Y REPOSITORIOS
      </p>
      <div
        className="project-track"
        ref={trackRef}
        role="region"
        aria-label="Carrusel de proyectos de ejemplo"
        tabIndex={0}
      >
        {projects.map((project, index) => (
          <article
            className="project-card"
            key={project.id}
            aria-label={`Proyecto de ejemplo ${index + 1}: ${project.title}`}
          >
            <div className={`project-card__visual project-card__visual--${project.visual}`}>
              <div className="project-visual__grid" />
              <div className="project-visual__window">
                <div className="project-visual__chrome">
                  <span />
                  <span />
                  <span />
                  <i>PROYECTO / 0{index + 1}</i>
                </div>
                <div className="project-visual__art">
                  <Code2 size={36} strokeWidth={1.1} aria-hidden="true" />
                  <span className="project-visual__orbit project-visual__orbit--one" />
                  <span className="project-visual__orbit project-visual__orbit--two" />
                  <span className="project-visual__cross">+</span>
                </div>
                <div className="project-visual__footer">
                  <span>EXPLORACIÓN DIGITAL</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </div>
              </div>
              <span className="project-card__number">0{index + 1}</span>
            </div>
            <div className="project-card__body">
              <div className="project-card__eyebrow">
                <span>{project.eyebrow}</span>
                <span className="project-card__year">202X</span>
              </div>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <div className="tag-list">
                {project.technologies.map((technology) => (
                  <Tag key={technology}>{technology}</Tag>
                ))}
              </div>
              <span className="project-card__placeholder">
                <ArrowUpRight size={15} aria-hidden="true" />
                ENLACE AL REPOSITORIO PENDIENTE
              </span>
            </div>
          </article>
        ))}
      </div>
      <div className="projects__footer">
        <span>DESLIZA PARA EXPLORAR <ArrowDown size={14} aria-hidden="true" /></span>
        <span>01 — 03</span>
      </div>
    </section>
  );
}
