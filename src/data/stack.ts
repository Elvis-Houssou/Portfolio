// Logos : Simple Icons (CC0) et Devicon (MIT), copiés dans /public/icons/tech.
export type Tech = { name: string; role: string; icon: string; color: string }

const t = (name: string, role: string, icon: string, color: string): Tech => ({ name, role, icon: `/icons/tech/${icon}.svg`, color })

export const requestPath = [
  {
    title: "Interface",
    lead: "Ce que l'utilisateur voit et touche.",
    techs: [
      t("Next.js", "Pages rendues côté serveur", "nextdotjs", "#000000"),
      t("React", "Composants d'interface", "react", "#149ECA"),
      t("TypeScript", "Types partagés de bout en bout", "typescript", "#3178C6"),
      t("Tailwind CSS", "Design system utilitaire", "tailwindcss", "#06B6D4"),
      t("Motion", "Animations et transitions", "framer", "#0055FF"),
    ],
  },
  {
    title: "API",
    lead: "Les règles métier et la sécurité.",
    techs: [
      t("FastAPI", "APIs REST typées", "fastapi", "#009688"),
      t("Laravel", "Applications métiers", "laravel", "#FF2D20"),
      t("Node.js", "Services et outils", "nodedotjs", "#5FA04E"),
      t("Python", "Logique et automatisations", "python", "#3776AB"),
      t("JWT", "Authentification", "jsonwebtokens", "#000000"),
    ],
  },
  {
    title: "Données",
    lead: "Ce qui doit rester vrai demain.",
    techs: [
      t("PostgreSQL", "Base principale", "postgresql", "#4169E1"),
      t("MySQL", "Projets Laravel", "mysql", "#4479A1"),
      t("SQL Server", "Systèmes d'entreprise", "microsoftsqlserver", "#CC2927"),
      t("Redis", "Cache et sessions", "redis", "#DC382D"),
      t("SQLAlchemy", "Modèles et migrations", "sqlalchemy", "#D71F00"),
    ],
  },
  {
    title: "Livraison",
    lead: "Du commit à la mise en ligne.",
    techs: [
      t("GitHub Actions", "Tests et intégration continue", "githubactions", "#2088FF"),
      t("Docker", "Environnements reproductibles", "docker", "#2496ED"),
      t("Vercel", "Déploiement des interfaces", "vercel", "#000000"),
      t("Render", "Hébergement des APIs", "render", "#000000"),
      t("AWS", "Stockage et sauvegardes", "amazonwebservices", "#FF9900"),
    ],
  },
]

const all = requestPath.flatMap((s) => s.techs)
/** Logo d'une techno citée dans un projet, si on l'a. */
export const techByName = (name: string) => all.find((x) => x.name.toLowerCase() === name.toLowerCase())
