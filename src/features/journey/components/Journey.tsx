import { ArrowDownRight } from "lucide-react";
import { journey } from "@/features/journey/data/journey";
import { SectionHeading } from "@/components/atoms/SectionHeading";
import { Tag } from "@/components/atoms/Tag";

export function Journey() {
  return (
    <section className="journey section-shell" id="recorrido">
      <div className="journey__intro">
        <SectionHeading
          index="01"
          eyebrow="El recorrido"
          title="Distintas capas. Un mismo propósito."
          description="Cada experiencia me llevó a mirar el software desde otro ángulo: construir, mejorar y crear nuevas formas de interactuar."
        />
        <p className="journey__side-note">
          UN CAMINO ENTRE
          <br />
          SISTEMAS Y EXPERIENCIAS
          <ArrowDownRight size={21} aria-hidden="true" />
        </p>
      </div>
      <div className="journey__timeline">
        <span className="journey__progress" aria-hidden="true" />
        {journey.map((item) => (
          <article className="journey-card" key={item.id}>
            <div className="journey-card__marker">
              <span>{item.number}</span>
            </div>
            <div className="journey-card__content">
              <div className="journey-card__topline">
                <p className="eyebrow">{item.period}</p>
                <span className="journey-card__chapter">{item.chapter}</span>
              </div>
              <h3>{item.company}</h3>
              <p className="journey-card__role">{item.role}</p>
              <p className="journey-card__description">{item.description}</p>
              <div className="tag-list">
                {item.technologies.map((technology) => (
                  <Tag key={technology}>{technology}</Tag>
                ))}
              </div>
            </div>
            <div className="journey-card__index">{item.number}</div>
          </article>
        ))}
      </div>
    </section>
  );
}
