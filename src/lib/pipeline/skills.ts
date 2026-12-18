// Canonical skill dictionary. Used to normalise LLM output (so "JS" and "javascript" count as one skill)
// and as the offline fallback extractor when no AI key is configured.

export type SkillCategory = "skill" | "tool" | "qualification" | "soft_skill";

interface Entry {
  name: string;
  category: SkillCategory;
  aliases: string[];
}

const D: Entry[] = [
  // Programming & software
  { name: "Python", category: "skill", aliases: ["python", "python3"] },
  { name: "JavaScript", category: "skill", aliases: ["javascript", "js", "ecmascript", "es6"] },
  { name: "TypeScript", category: "skill", aliases: ["typescript", "ts"] },
  { name: "Java", category: "skill", aliases: ["java"] },
  { name: "C#", category: "skill", aliases: ["c#", "csharp", "c sharp", ".net", "dotnet", "asp.net"] },
  { name: "C++", category: "skill", aliases: ["c++", "cpp"] },
  { name: "Go", category: "skill", aliases: ["golang", "go lang"] },
  { name: "PHP", category: "skill", aliases: ["php", "laravel"] },
  { name: "Kotlin", category: "skill", aliases: ["kotlin"] },
  { name: "Swift", category: "skill", aliases: ["swift"] },
  { name: "HTML", category: "skill", aliases: ["html", "html5"] },
  { name: "CSS", category: "skill", aliases: ["css", "css3", "sass", "scss", "tailwind", "tailwindcss"] },
  { name: "React", category: "tool", aliases: ["react", "react.js", "reactjs", "react native"] },
  { name: "Angular", category: "tool", aliases: ["angular"] },
  { name: "Vue.js", category: "tool", aliases: ["vue", "vue.js", "vuejs", "nuxt"] },
  { name: "Next.js", category: "tool", aliases: ["next.js", "nextjs"] },
  { name: "Node.js", category: "tool", aliases: ["node", "node.js", "nodejs", "express", "express.js"] },
  { name: "Django", category: "tool", aliases: ["django"] },
  { name: "Spring", category: "tool", aliases: ["spring", "spring boot"] },
  { name: "SQL", category: "skill", aliases: ["sql", "mysql", "t-sql", "pl/sql"] },
  { name: "PostgreSQL", category: "tool", aliases: ["postgresql", "postgres"] },
  { name: "MongoDB", category: "tool", aliases: ["mongodb", "mongo"] },
  { name: "Git", category: "tool", aliases: ["git", "github", "gitlab", "version control"] },
  { name: "Docker", category: "tool", aliases: ["docker", "containers", "containerization"] },
  { name: "Kubernetes", category: "tool", aliases: ["kubernetes", "k8s"] },
  { name: "AWS", category: "tool", aliases: ["aws", "amazon web services"] },
  { name: "Azure", category: "tool", aliases: ["azure", "microsoft azure"] },
  { name: "Google Cloud", category: "tool", aliases: ["gcp", "google cloud", "google cloud platform"] },
  { name: "Linux", category: "skill", aliases: ["linux", "unix", "bash", "shell scripting"] },
  { name: "REST APIs", category: "skill", aliases: ["rest", "rest api", "rest apis", "restful", "api", "apis", "graphql"] },
  { name: "CI/CD", category: "skill", aliases: ["ci/cd", "continuous integration", "jenkins", "github actions"] },
  { name: "Testing", category: "skill", aliases: ["testing", "unit testing", "test automation", "jest", "pytest", "selenium", "cypress", "tdd"] },
  { name: "Agile", category: "skill", aliases: ["agile", "scrum", "kanban", "jira"] },
  { name: "Microservices", category: "skill", aliases: ["microservices", "microservice"] },
  // Data
  { name: "Pandas", category: "tool", aliases: ["pandas"] },
  { name: "NumPy", category: "tool", aliases: ["numpy"] },
  { name: "Machine Learning", category: "skill", aliases: ["machine learning", "ml"] },
  { name: "Deep Learning", category: "skill", aliases: ["deep learning", "neural networks"] },
  { name: "PyTorch", category: "tool", aliases: ["pytorch"] },
  { name: "TensorFlow", category: "tool", aliases: ["tensorflow", "keras"] },
  { name: "Scikit-learn", category: "tool", aliases: ["scikit-learn", "sklearn"] },
  { name: "Statistics", category: "skill", aliases: ["statistics", "statistical analysis", "statistik"] },
  { name: "Power BI", category: "tool", aliases: ["power bi", "powerbi"] },
  { name: "Tableau", category: "tool", aliases: ["tableau"] },
  { name: "Excel", category: "tool", aliases: ["excel", "ms excel", "microsoft excel", "spreadsheets", "google sheets"] },
  { name: "Spark", category: "tool", aliases: ["spark", "pyspark", "apache spark", "databricks"] },
  { name: "Airflow", category: "tool", aliases: ["airflow", "apache airflow"] },
  { name: "dbt", category: "tool", aliases: ["dbt"] },
  { name: "ETL", category: "skill", aliases: ["etl", "elt", "data pipelines"] },
  { name: "Data Visualization", category: "skill", aliases: ["data visualization", "data visualisation", "dashboards"] },
  { name: "NLP", category: "skill", aliases: ["nlp", "natural language processing"] },
  { name: "LLMs", category: "skill", aliases: ["llm", "llms", "large language models", "generative ai", "genai", "prompt engineering"] },
  { name: "R", category: "skill", aliases: ["r programming", "r language"] },
  // Design
  { name: "Figma", category: "tool", aliases: ["figma"] },
  { name: "Adobe Photoshop", category: "tool", aliases: ["photoshop", "adobe photoshop"] },
  { name: "Adobe Illustrator", category: "tool", aliases: ["illustrator", "adobe illustrator"] },
  { name: "Adobe InDesign", category: "tool", aliases: ["indesign", "adobe indesign"] },
  { name: "Adobe After Effects", category: "tool", aliases: ["after effects", "adobe after effects"] },
  { name: "Adobe Creative Cloud", category: "tool", aliases: ["adobe creative cloud", "adobe creative suite", "adobe cc"] },
  { name: "Canva", category: "tool", aliases: ["canva"] },
  { name: "Prototyping", category: "skill", aliases: ["prototyping", "prototypes"] },
  { name: "Wireframing", category: "skill", aliases: ["wireframing", "wireframes"] },
  { name: "User Research", category: "skill", aliases: ["user research", "ux research", "usability testing"] },
  { name: "Typography", category: "skill", aliases: ["typography"] },
  { name: "Design Systems", category: "skill", aliases: ["design systems", "design system"] },
  { name: "Accessibility", category: "skill", aliases: ["accessibility", "a11y", "wcag"] },
  // Marketing
  { name: "SEO", category: "skill", aliases: ["seo", "search engine optimization", "search engine optimisation"] },
  { name: "SEM", category: "skill", aliases: ["sem", "ppc", "paid search"] },
  { name: "Google Ads", category: "tool", aliases: ["google ads", "adwords"] },
  { name: "Google Analytics", category: "tool", aliases: ["google analytics", "ga4"] },
  { name: "Meta Ads", category: "tool", aliases: ["meta ads", "facebook ads", "instagram ads"] },
  { name: "Social Media Marketing", category: "skill", aliases: ["social media", "social media marketing", "smm"] },
  { name: "Content Marketing", category: "skill", aliases: ["content marketing", "content creation", "content strategy"] },
  { name: "Email Marketing", category: "skill", aliases: ["email marketing", "newsletters", "mailchimp"] },
  { name: "Copywriting", category: "skill", aliases: ["copywriting", "copy writing"] },
  { name: "HubSpot", category: "tool", aliases: ["hubspot"] },
  { name: "CRM", category: "tool", aliases: ["crm", "salesforce"] },
  { name: "Marketing Automation", category: "skill", aliases: ["marketing automation"] },
  { name: "A/B Testing", category: "skill", aliases: ["a/b testing", "ab testing", "split testing"] },
  // Electrical engineering
  { name: "Circuit Design", category: "skill", aliases: ["circuit design", "schaltungsentwicklung", "analog design", "digital design"] },
  { name: "PCB Design", category: "skill", aliases: ["pcb design", "pcb", "pcb layout", "leiterplatten"] },
  { name: "Altium Designer", category: "tool", aliases: ["altium", "altium designer"] },
  { name: "KiCad", category: "tool", aliases: ["kicad"] },
  { name: "AutoCAD", category: "tool", aliases: ["autocad", "autocad electrical"] },
  { name: "EPLAN", category: "tool", aliases: ["eplan"] },
  { name: "MATLAB", category: "tool", aliases: ["matlab"] },
  { name: "Simulink", category: "tool", aliases: ["simulink"] },
  { name: "PLC", category: "skill", aliases: ["plc", "sps", "siemens tia", "tia portal", "step 7"] },
  { name: "SCADA", category: "tool", aliases: ["scada"] },
  { name: "Embedded C", category: "skill", aliases: ["embedded c", "embedded systems", "firmware"] },
  { name: "Microcontrollers", category: "skill", aliases: ["microcontrollers", "microcontroller", "stm32", "arduino", "esp32"] },
  { name: "FPGA", category: "skill", aliases: ["fpga", "vhdl", "verilog"] },
  { name: "Power Systems", category: "skill", aliases: ["power systems", "power distribution", "energietechnik", "high voltage", "hochspannung"] },
  { name: "Control Systems", category: "skill", aliases: ["control systems", "regelungstechnik", "control engineering"] },
  { name: "LabVIEW", category: "tool", aliases: ["labview"] },
  { name: "Electrical Safety", category: "skill", aliases: ["electrical safety", "iec standards", "iec", "vde"] },
  // Qualifications
  { name: "Bachelor's Degree", category: "qualification", aliases: ["bachelor", "bachelor's", "bachelors", "bachelor's degree", "bsc", "b.sc", "ba", "undergraduate degree"] },
  { name: "Master's Degree", category: "qualification", aliases: ["master", "master's", "masters", "master's degree", "msc", "m.sc"] },
  { name: "Engineering Degree", category: "qualification", aliases: ["engineering degree", "degree in electrical engineering", "electrical engineering degree", "dipl.-ing", "diplom"] },
  { name: "Computer Science Degree", category: "qualification", aliases: ["computer science degree", "degree in computer science", "cs degree", "informatik"] },
  { name: "Professional Certification", category: "qualification", aliases: ["certification", "certifications", "certified"] },
  { name: "Driving Licence", category: "qualification", aliases: ["driving licence", "driving license", "führerschein"] },
  // Soft skills & languages
  { name: "Communication", category: "soft_skill", aliases: ["communication", "communication skills", "kommunikationsfähigkeit"] },
  { name: "Teamwork", category: "soft_skill", aliases: ["teamwork", "team player", "collaboration", "teamfähigkeit"] },
  { name: "Problem Solving", category: "soft_skill", aliases: ["problem solving", "problem-solving", "analytical thinking", "analytical skills"] },
  { name: "English", category: "soft_skill", aliases: ["english", "englisch", "fluent english"] },
  { name: "German", category: "soft_skill", aliases: ["german", "deutsch", "deutschkenntnisse"] },
  { name: "Time Management", category: "soft_skill", aliases: ["time management", "organisation", "organization skills"] },
];

const aliasMap = new Map<string, Entry>();
for (const e of D) {
  aliasMap.set(e.name.toLowerCase(), e);
  for (const a of e.aliases) aliasMap.set(a.toLowerCase(), e);
}

function clean(s: string) {
  return s.toLowerCase().replace(/[()\[\]"']/g, "").replace(/\s+/g, " ").trim();
}

/** Maps any spelling of a skill to its canonical name and category. */
export function normalizeSkill(raw: string, hint?: string): { name: string; category: SkillCategory } | null {
  const c = clean(raw);
  if (!c || c.length > 60) return null;
  const hit = aliasMap.get(c);
  if (hit) return { name: hit.name, category: hit.category };
  const cat: SkillCategory = (["skill", "tool", "qualification", "soft_skill"] as const).includes(hint as SkillCategory)
    ? (hint as SkillCategory)
    : "skill";
  // Title-case unknown skills for consistent display.
  const name = c.replace(/\b([a-z])/g, (m) => m.toUpperCase());
  return { name, category: cat };
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&");
}

const matchers = D.flatMap((e) =>
  [e.name.toLowerCase(), ...e.aliases]
    .filter((a) => a.length >= 2 && !["go", "r", "ba", "ts", "js", "ml", "api", "sps", "iec"].includes(a))
    .map((a) => ({ e, re: new RegExp(`(^|[^a-z0-9+#])${escapeRe(a)}($|[^a-z0-9+#])`, "i") })),
);

/** Offline fallback: dictionary-based extraction from a job description. */
export function extractSkillsByDictionary(text: string): { name: string; category: SkillCategory }[] {
  const found = new Map<string, SkillCategory>();
  for (const { e, re } of matchers) {
    if (!found.has(e.name) && re.test(text)) found.set(e.name, e.category);
  }
  return [...found].map(([name, category]) => ({ name, category }));
}

export const SKILL_DICTIONARY = D;
