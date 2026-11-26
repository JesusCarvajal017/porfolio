import { ArrowUpRight, Layers3, Orbit, ScanLine } from "lucide-react";
import {
  certifications,
  education,
  profile,
  skillGroups,
} from "@/features/profile/data/profile";
import { SectionHeading } from "@/components/atoms/SectionHeading";
import { TechnologyIcon } from "@/components/atoms/TechnologyIcon";

const principles = [
  {
    icon: Layers3,
    title: "Pensar en sistemas",
    text: "Arquitecturas claras, soluciones mantenibles y atención a los detalles que no se ven.",
  },
  {
    icon: ScanLine,
    title: "Diseñar para personas",
    text: "Interfaces que ayudan a entender, decidir y completar una tarea con confianza.",
  },
  {
    icon: Orbit,
    title: "Explorar lo interactivo",
    text: "Curiosidad por unir software, 3D e interacción en experiencias diferentes.",
  },
];

export function About() {
  return (
    <>
      <section className="about section-shell" id="sobre-mi">
        <div className="about__heading">
          <SectionHeading
            index="03"
            eyebrow="Sobre mí"
            title="Curiosidad técnica. Mirada humana."
          />
          <p className="about__statement">{profile.about}</p>
        </div>
        <div className="principles">
          {principles.map(({ icon: Icon, title, text }, index) => (
            <article className="principle-card" key={title}>
              <span className="principle-card__index">0{index + 1} /</span>
              <Icon size={23} strokeWidth={1.5} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="skills-block">
          <div className="skills-block__heading">
            <p className="eyebrow">Herramientas de trabajo</p>
            <span>Una caja de herramientas en constante evolución.</span>
          </div>
          <div className="skill-groups">
            {skillGroups.map((group) => (
              <div className="skill-group" key={group.label}>
                <h3>{group.label}</h3>
                <div className="technology-grid">
                  {group.skills.map((skill) => (
                    <div className="technology-card" key={skill.name}>
                      <TechnologyIcon icon={skill.icon} />
                      <span>{skill.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="education section-shell" id="formacion">
        <div className="education__intro">
          <SectionHeading
            index="04"
            eyebrow="Formación continua"
            title="Aprender también es parte del trabajo."
          />
          <p>Formación en tecnología, bases sólidas y curiosidad para seguir avanzando.</p>
        </div>
        <div className="education__columns">
          <div className="education-list">
            {education.map((item) => (
              <article className="education-item" key={item.title}>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.institution}</p>
                </div>
                <span>{item.detail}</span>
              </article>
            ))}
          </div>
          <div className="certification-list">
            <p className="eyebrow">Cursos y certificaciones</p>
            {certifications.map((certification) => (
              <p className="certification-item" key={certification}>
                <span className="certification-item__dot" />
                {certification}
                <ArrowUpRight size={13} aria-hidden="true" />
              </p>
            ))}
          </div>
        </div>
        <p className="education__name">{profile.shortName}<span> / 2026</span></p>
      </section>
    </>
  );
}
