/* ==========================================================================
   ExpertiseTI — JOB POSTINGS
   --------------------------------------------------------------------------
   HOW TO POST A JOB
   1. Copy one of the blocks below (from "{" to "},") and paste it at the top of the list.
   2. Give it a unique "id" (letters, numbers and dashes only, e.g. "eti-2026-004").
   3. Fill in the English (en) and French (fr) text.
   4. Set "draft" to false to publish it. Drafts are hidden from visitors
      (preview them by opening jobs.html?preview=1).
   5. To remove a job, delete its block or set "draft" back to true.

   Allowed values
     type : "permanent" | "contract" | "contract-to-hire"
     mode : "onsite" | "hybrid" | "remote"
     posted : date in YYYY-MM-DD format
   ========================================================================== */
window.JOBS = [

  {
    id: "eti-2026-001",
    draft: true,            // ← EXAMPLE POSTING: set to false to publish
    posted: "2026-11-10",
    type: "permanent",
    mode: "hybrid",
    location: { en: "Montréal, QC", fr: "Montréal (Québec)" },
    title: {
      en: "Senior Power BI Developer",
      fr: "Développeuse ou développeur Power BI principal"
    },
    summary: {
      en: "Our client, a leading financial services organization, is looking for a senior Power BI developer to design and deliver enterprise dashboards and data models.",
      fr: "Notre client, une organisation de premier plan dans le secteur des services financiers, recherche une développeuse ou un développeur Power BI principal pour concevoir et livrer des tableaux de bord et des modèles de données à l’échelle de l’entreprise."
    },
    responsibilities: {
      en: [
        "Gather reporting requirements with business stakeholders",
        "Design and optimize semantic models and DAX measures",
        "Build interactive dashboards and paginated reports",
        "Manage workspaces, security and deployment pipelines",
        "Coach business users on self-service analytics"
      ],
      fr: [
        "Recueillir les besoins en matière de rapports auprès des parties prenantes",
        "Concevoir et optimiser des modèles sémantiques et des mesures DAX",
        "Créer des tableaux de bord interactifs et des rapports paginés",
        "Gérer les espaces de travail, la sécurité et les pipelines de déploiement",
        "Accompagner les utilisateurs dans l’analytique libre-service"
      ]
    },
    requirements: {
      en: [
        "5+ years of experience in business intelligence",
        "Advanced knowledge of Power BI, DAX and Power Query",
        "Strong SQL skills and dimensional modelling experience",
        "Excellent communication skills in French and English"
      ],
      fr: [
        "Plus de 5 ans d’expérience en intelligence d’affaires",
        "Connaissance approfondie de Power BI, de DAX et de Power Query",
        "Solides compétences en SQL et expérience en modélisation dimensionnelle",
        "Excellentes aptitudes en communication en français et en anglais"
      ]
    },
    assets: {
      en: ["Microsoft Fabric or Azure Synapse experience", "PL-300 certification"],
      fr: ["Expérience avec Microsoft Fabric ou Azure Synapse", "Certification PL-300"]
    }
  },

  {
    id: "eti-2026-002",
    draft: true,            // ← EXAMPLE POSTING: set to false to publish
    posted: "2026-11-05",
    type: "contract",
    mode: "remote",
    location: { en: "Remote — Quebec", fr: "Télétravail — Québec" },
    title: {
      en: "Data Developer (Azure) — 12-month contract",
      fr: "Développeuse ou développeur de données (Azure) — contrat de 12 mois"
    },
    summary: {
      en: "Join a data modernization project to build and maintain cloud data pipelines and a lakehouse platform on Microsoft Azure.",
      fr: "Participez à un projet de modernisation des données visant à développer et à maintenir des pipelines de données infonuagiques et une plateforme lakehouse sur Microsoft Azure."
    },
    responsibilities: {
      en: [
        "Develop ETL/ELT pipelines with Azure Data Factory and Databricks",
        "Model and load data into the lakehouse (bronze, silver, gold layers)",
        "Implement data quality controls and monitoring",
        "Document data flows and contribute to code reviews"
      ],
      fr: [
        "Développer des pipelines ETL/ELT avec Azure Data Factory et Databricks",
        "Modéliser et charger les données dans la plateforme lakehouse (couches bronze, argent et or)",
        "Mettre en place des contrôles de qualité des données et une surveillance",
        "Documenter les flux de données et participer aux revues de code"
      ]
    },
    requirements: {
      en: [
        "3+ years of experience in data integration or data engineering",
        "Hands-on experience with Azure Data Factory, Databricks and Python/PySpark",
        "Strong SQL skills",
        "Ability to work independently in a remote team"
      ],
      fr: [
        "Plus de 3 ans d’expérience en intégration ou en ingénierie des données",
        "Expérience pratique avec Azure Data Factory, Databricks et Python/PySpark",
        "Solides compétences en SQL",
        "Capacité à travailler de façon autonome au sein d’une équipe à distance"
      ]
    },
    assets: {
      en: ["Experience with Microsoft Fabric", "Knowledge of CI/CD with Azure DevOps"],
      fr: ["Expérience avec Microsoft Fabric", "Connaissance de l’intégration et du déploiement continus (CI/CD) avec Azure DevOps"]
    }
  },

  {
    id: "eti-2026-003",
    draft: true,            // ← EXAMPLE POSTING: set to false to publish
    posted: "2026-10-28",
    type: "contract-to-hire",
    mode: "hybrid",
    location: { en: "Montréal, QC", fr: "Montréal (Québec)" },
    title: {
      en: "IT Project Manager",
      fr: "Gestionnaire de projets TI"
    },
    summary: {
      en: "Lead the delivery of a portfolio of IT and BI projects for a growing organization, working closely with business and technical teams.",
      fr: "Dirigez la réalisation d’un portefeuille de projets TI et BI pour une organisation en croissance, en étroite collaboration avec les équipes d’affaires et techniques."
    },
    responsibilities: {
      en: [
        "Plan, execute and close projects within scope, schedule and budget",
        "Coordinate internal teams, consultants and vendors",
        "Manage risks, issues and change requests",
        "Report project status to the steering committee"
      ],
      fr: [
        "Planifier, réaliser et clore les projets dans le respect de la portée, de l’échéancier et du budget",
        "Coordonner les équipes internes, les consultants et les fournisseurs",
        "Gérer les risques, les problèmes et les demandes de changement",
        "Rendre compte de l’avancement des projets au comité directeur"
      ]
    },
    requirements: {
      en: [
        "7+ years of experience managing IT projects",
        "Experience with both traditional and agile approaches",
        "Strong leadership and stakeholder management skills",
        "Bilingual (French and English)"
      ],
      fr: [
        "Plus de 7 ans d’expérience en gestion de projets TI",
        "Expérience des approches traditionnelle et agile",
        "Leadership affirmé et habileté à gérer les parties prenantes",
        "Bilinguisme (français et anglais)"
      ]
    },
    assets: {
      en: ["PMP or PRINCE2 certification", "Experience with BI or data projects"],
      fr: ["Certification PMP ou PRINCE2", "Expérience dans des projets BI ou de données"]
    }
  }

];
