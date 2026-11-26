export type PortfolioProject = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  technologies: string[];
  visual: "violet" | "green" | "blue";
  repositoryUrl: string;
  liveUrl?: string;
};

// Replace these explicitly fictional cards with verified project details and links.
export const projects: PortfolioProject[] = [
  {
    id: "project-demo-01",
    eyebrow: "Proyecto de ejemplo · Reemplazar",
    title: "Plataforma de experiencias",
    description:
      "Espacio provisional para contar el reto, tu aporte y el resultado de uno de tus proyectos reales.",
    technologies: ["React", "API REST", "PostgreSQL"],
    visual: "violet",
    repositoryUrl: "",
  },
  {
    id: "project-demo-02",
    eyebrow: "Proyecto de ejemplo · Reemplazar",
    title: "Herramienta para equipos",
    description:
      "Una tarjeta de muestra. Añade aquí el contexto del producto, las decisiones técnicas y lo que aprendiste.",
    technologies: ["C#", ".NET", "SQL Server"],
    visual: "green",
    repositoryUrl: "",
  },
  {
    id: "project-demo-03",
    eyebrow: "Proyecto de ejemplo · Reemplazar",
    title: "Un mundo interactivo",
    description:
      "Usa este espacio para presentar una experiencia 3D, una aplicación móvil o cualquier trabajo que quieras destacar.",
    technologies: ["Unity", "C#", "3D"],
    visual: "blue",
    repositoryUrl: "",
  },
];
