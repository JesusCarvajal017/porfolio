import {
  Boxes,
  Database,
  Layers3,
  Network,
  Workflow,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const deviconClasses: Record<string, string> = {
  angular: "devicon-angular-plain",
  azure: "devicon-azure-plain",
  csharp: "devicon-csharp-plain",
  css: "devicon-css3-plain",
  dotnet: "devicon-dotnetcore-plain",
  git: "devicon-git-plain",
  html: "devicon-html5-plain",
  java: "devicon-java-plain",
  javascript: "devicon-javascript-plain",
  mysql: "devicon-mysql-plain",
  nodejs: "devicon-nodejs-plain",
  php: "devicon-php-plain",
  postgresql: "devicon-postgresql-plain",
  react: "devicon-react-original",
  unity: "devicon-unity-plain",
  visualbasic: "devicon-visualstudio-plain",
};

const genericIcons: Record<string, LucideIcon> = {
  boxes: Boxes,
  database: Database,
  layers: Layers3,
  network: Network,
  workflow: Workflow,
};

type TechnologyIconProps = {
  icon: string;
};

export function TechnologyIcon({ icon }: TechnologyIconProps) {
  const deviconClass = deviconClasses[icon];

  if (deviconClass) {
    return (
      <i
        className={`technology-icon__brand ${deviconClass}`}
        aria-hidden="true"
      />
    );
  }

  const Icon = genericIcons[icon];

  return Icon ? (
    <Icon className="technology-icon__generic" aria-hidden="true" />
  ) : (
    <span className="technology-icon__generic" aria-hidden="true">
      {"</>"}
    </span>
  );
}
