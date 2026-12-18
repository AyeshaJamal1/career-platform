// Curated starter content. Admins can add, edit or remove resources from the admin panel.

export interface SeedCareer {
  slug: string;
  name: string;
  icon: string;
  tagline: string;
  description: string;
  search_terms: string[];
  title_keywords: string[];
  roadmap: { stage: string; title: string; description: string; skills: string[] }[];
}

export const CAREERS: SeedCareer[] = [
  {
    slug: "software-development",
    name: "Software Development",
    icon: "💻",
    tagline: "Build the apps, websites and systems people use every day.",
    description:
      "Software developers design, write, test and maintain code for web, mobile and backend systems. Entry-level roles include junior web developer, frontend developer, backend developer and software engineering intern. Employers usually look for one solid programming language, version control with Git, a few finished projects, and the ability to learn new tools quickly. A computer science degree helps but strong portfolios regularly get people hired without one.",
    search_terms: ["software developer", "web developer"],
    title_keywords: ["software", "developer", "entwickler", "programmer", "frontend", "front-end", "backend", "back-end", "full stack", "fullstack", "full-stack", "devops", "web engineer", "mobile engineer", "ios engineer", "android", "softwareentwickler", "qa engineer", "test automation", "site reliability", "platform engineer"],
    roadmap: [
      { stage: "Foundations", title: "Learn how computers and the web work", description: "Understand files, the command line, how browsers talk to servers (HTTP), and what a programming language is. CS50x or the Missing Semester are great starts.", skills: ["Command Line", "Computer Science Basics"] },
      { stage: "Foundations", title: "Pick one language and get comfortable", description: "Choose Python or JavaScript. Practise variables, loops, functions, lists/objects and debugging until you can solve small problems without a tutorial.", skills: ["Python", "JavaScript"] },
      { stage: "Foundations", title: "Use Git and GitHub for everything", description: "Commit your practice code, write README files, and learn branching and pull requests. Your GitHub becomes part of your portfolio.", skills: ["Git", "GitHub"] },
      { stage: "Core skills", title: "Build web pages with HTML, CSS and JavaScript", description: "Make responsive pages, then add interactivity. Learn how the DOM works and how to fetch data from an API.", skills: ["HTML", "CSS", "JavaScript", "REST APIs"] },
      { stage: "Core skills", title: "Learn a framework and a database", description: "Pick a popular stack such as React + Node.js or Django. Learn SQL basics and how an app stores and reads data.", skills: ["React", "Node.js", "SQL", "Databases"] },
      { stage: "Build projects", title: "Ship three real projects", description: "Build things that solve a problem you or people around you have. Deploy them online so anyone can open them.", skills: ["Deployment", "Problem Solving"] },
      { stage: "Get job-ready", title: "Learn testing, data structures and interviews", description: "Write tests, learn common data structures and algorithms, and practise explaining your code out loud.", skills: ["Testing", "Data Structures", "Algorithms"] },
      { stage: "Get job-ready", title: "Polish your profile and apply for internships", description: "Clean up GitHub, write a one-page CV, set up LinkedIn, contribute to open source, and apply for internships or junior roles.", skills: ["Communication", "Teamwork"] },
    ],
  },
  {
    slug: "data-science",
    name: "Data Science & AI",
    icon: "📊",
    tagline: "Turn data into decisions, insights and intelligent products.",
    description:
      "Data analysts, data scientists and machine-learning engineers collect, clean, analyse and model data to answer questions and build predictive systems. Entry points include data analyst, junior data scientist and BI analyst. Employers commonly ask for SQL, Python (pandas), statistics, data visualisation and communication skills; ML roles add machine learning libraries and maths.",
    search_terms: ["data analyst", "data scientist"],
    title_keywords: ["data scientist", "data analyst", "data engineer", "machine learning", "ml engineer", "ai engineer", "business intelligence", "bi analyst", "bi developer", "analytics engineer", "datenanalyst", "data science", "deep learning", "nlp", "computer vision"],
    roadmap: [
      { stage: "Foundations", title: "Refresh maths: statistics, probability, linear algebra", description: "Mean, variance, distributions, correlation, hypothesis tests, vectors and matrices. Khan Academy and 3Blue1Brown cover all of it free.", skills: ["Statistics", "Probability", "Linear Algebra"] },
      { stage: "Foundations", title: "Learn Python for data", description: "Python basics, then pandas and NumPy for loading, cleaning and transforming data in notebooks.", skills: ["Python", "Pandas", "NumPy", "Jupyter"] },
      { stage: "Foundations", title: "Learn SQL properly", description: "SELECT, JOIN, GROUP BY, window functions. Almost every data job tests SQL.", skills: ["SQL"] },
      { stage: "Core skills", title: "Visualise and communicate data", description: "Build clear charts and dashboards with matplotlib/seaborn and a BI tool such as Power BI or Tableau. Practise telling a story with numbers.", skills: ["Data Visualization", "Power BI", "Tableau", "Excel"] },
      { stage: "Core skills", title: "Learn machine learning fundamentals", description: "Regression, classification, train/test splits, evaluation metrics and overfitting using scikit-learn.", skills: ["Machine Learning", "Scikit-learn"] },
      { stage: "Build projects", title: "Do three end-to-end data projects", description: "Find a real dataset (Kaggle, government open data), ask a question, clean it, analyse it, and publish a write-up or dashboard.", skills: ["Data Cleaning", "Problem Solving"] },
      { stage: "Get job-ready", title: "Go deeper: deep learning or data engineering", description: "Choose a direction: deep learning (PyTorch/TensorFlow, LLMs) or data engineering (pipelines, cloud, Spark).", skills: ["Deep Learning", "PyTorch", "Cloud"] },
      { stage: "Get job-ready", title: "Build a portfolio and apply", description: "Publish notebooks on GitHub/Kaggle, earn a recognised certificate if useful, and apply for analyst internships.", skills: ["Communication", "Git"] },
    ],
  },
  {
    slug: "ui-ux-design",
    name: "UI/UX & Graphic Design",
    icon: "🎨",
    tagline: "Design experiences and visuals that people love to use.",
    description:
      "Designers shape how products look and feel. UX designers research users and design flows; UI designers craft interfaces; graphic designers create visual identities, marketing assets and layouts. Employers look for a strong portfolio first, plus tools such as Figma and Adobe Creative Cloud, design fundamentals (typography, colour, layout), and the ability to explain design decisions.",
    search_terms: ["ux designer", "graphic designer"],
    title_keywords: ["designer", "ux ", "ux/", "ui/ux", "user experience", "product design", "grafik", "graphic", "visual design", "motion design", "illustrator", "mediengestalter", "art director", "creative designer"],
    roadmap: [
      { stage: "Foundations", title: "Learn design fundamentals", description: "Typography, colour, layout, hierarchy, contrast and spacing. Copy designs you admire to train your eye.", skills: ["Typography", "Color Theory", "Layout"] },
      { stage: "Foundations", title: "Get fluent in Figma", description: "Frames, auto layout, components and prototyping. Figma is the industry standard for UI work.", skills: ["Figma", "Prototyping"] },
      { stage: "Foundations", title: "Learn the basics of Adobe tools or Canva", description: "Photoshop and Illustrator for graphic work; Canva for quick social and marketing designs.", skills: ["Adobe Photoshop", "Adobe Illustrator", "Canva"] },
      { stage: "Core skills", title: "Learn the UX process", description: "User research, personas, user journeys, wireframing and usability testing.", skills: ["User Research", "Wireframing", "Usability Testing"] },
      { stage: "Core skills", title: "Study design systems and accessibility", description: "Learn how Material Design and Apple's guidelines work, and design for colour contrast and screen readers.", skills: ["Design Systems", "Accessibility"] },
      { stage: "Build projects", title: "Create three case studies", description: "Redesign a local app or website, design a brand for a small business, and solve one real problem end to end. Document your process, not just the final screens.", skills: ["Case Studies", "Problem Solving"] },
      { stage: "Get job-ready", title: "Publish your portfolio", description: "Put case studies on Behance, Dribbble or a personal site. Quality beats quantity.", skills: ["Portfolio", "Communication"] },
      { stage: "Get job-ready", title: "Freelance, intern and get feedback", description: "Take small freelance jobs, join design communities, ask for critique, and apply for internships.", skills: ["Feedback", "Teamwork"] },
    ],
  },
  {
    slug: "digital-marketing",
    name: "Digital Marketing",
    icon: "📣",
    tagline: "Grow brands and businesses online.",
    description:
      "Digital marketers attract and convert customers through search engines, social media, email, content and paid ads. Entry roles include marketing assistant, social media executive, SEO executive and content writer. Employers look for platform certifications (Google, Meta, HubSpot), analytics skills, good writing, and proof you have grown an account, page or campaign.",
    search_terms: ["digital marketing", "social media marketing"],
    title_keywords: ["marketing", "seo", "sem", "social media", "content writer", "content manager", "copywriter", "growth", "performance marketing", "ppc", "brand", "community manager", "e-commerce manager", "online marketing"],
    roadmap: [
      { stage: "Foundations", title: "Understand marketing basics", description: "Customers, funnels, positioning, the 4 Ps, and how online channels fit together.", skills: ["Marketing Fundamentals"] },
      { stage: "Foundations", title: "Learn to write well online", description: "Headlines, short-form copy, captions, emails and blog posts. Writing is the core skill in marketing.", skills: ["Copywriting", "Content Marketing"] },
      { stage: "Core skills", title: "Learn SEO", description: "Keyword research, on-page SEO, technical basics and link building. Start with Google's own SEO starter guide.", skills: ["SEO"] },
      { stage: "Core skills", title: "Learn social media and paid ads", description: "Organic content strategy plus Meta Ads and Google Ads campaign basics.", skills: ["Social Media Marketing", "Google Ads", "Meta Ads"] },
      { stage: "Core skills", title: "Learn analytics", description: "Google Analytics 4, UTM links, conversion tracking and simple A/B tests. Learn to report results in Excel or Sheets.", skills: ["Google Analytics", "A/B Testing", "Excel"] },
      { stage: "Build projects", title: "Grow something real", description: "Run a page, blog or small shop for yourself, a club or a local business. Track the numbers before and after.", skills: ["Campaign Management", "Problem Solving"] },
      { stage: "Get job-ready", title: "Earn free certifications", description: "Google Ads / Analytics (Skillshop), HubSpot Inbound or Content Marketing, Meta Blueprint courses.", skills: ["Certifications", "HubSpot"] },
      { stage: "Get job-ready", title: "Build a results-based portfolio", description: "Show campaigns with screenshots and numbers: reach, clicks, conversions, cost. Apply for internships and freelance work.", skills: ["Communication", "Reporting"] },
    ],
  },
  {
    slug: "electrical-engineering",
    name: "Electrical Engineering",
    icon: "⚡",
    tagline: "Power the world and design the electronics inside everything.",
    description:
      "Electrical and electronics engineers design, build and maintain power systems, electronic circuits, control systems and embedded devices. Entry roles include graduate/trainee engineer, electronics technician, design engineer and maintenance engineer. Employers typically require an accredited engineering degree (and in Pakistan, Pakistan Engineering Council registration), plus circuit analysis, simulation tools such as MATLAB, CAD/PCB tools, PLCs for industrial roles, and hands-on lab or project experience.",
    search_terms: ["electrical engineer", "electronics engineer"],
    title_keywords: ["electrical", "electronics", "elektro", "elektronik", "electronic engineer", "power engineer", "power systems", "hardware engineer", "pcb", "plc", "automation engineer", "automatisierung", "embedded hardware", "rf engineer", "control engineer", "instrumentation", "energy engineer", "substation"],
    roadmap: [
      { stage: "Foundations", title: "Master physics and maths", description: "Electricity and magnetism, calculus, differential equations and complex numbers are the language of EE.", skills: ["Physics", "Calculus", "Mathematics"] },
      { stage: "Foundations", title: "Learn circuit analysis", description: "Ohm's law, Kirchhoff's laws, AC/DC circuits, Thevenin equivalents and basic components. Use a simulator to check your work.", skills: ["Circuit Analysis", "Circuit Simulation"] },
      { stage: "Foundations", title: "Get hands-on with electronics", description: "Breadboards, multimeters, soldering and an Arduino starter kit. Build small circuits that light, sense and move things.", skills: ["Arduino", "Soldering", "Multimeter"] },
      { stage: "Core skills", title: "Learn MATLAB and simulation", description: "MATLAB/Simulink is used across signals, control and power courses and many engineering jobs.", skills: ["MATLAB", "Simulink"] },
      { stage: "Core skills", title: "Learn PCB design and embedded C", description: "Design a simple board in KiCad and program microcontrollers in C.", skills: ["PCB Design", "KiCad", "Embedded C", "Microcontrollers"] },
      { stage: "Core skills", title: "Pick a direction: power, electronics or automation", description: "Power systems, electronics/embedded, or industrial automation (PLCs, SCADA). Take electives and projects in that area.", skills: ["Power Systems", "PLC", "Control Systems"] },
      { stage: "Build projects", title: "Build and document engineering projects", description: "A solar charge controller, a home-automation system, a motor controller. Record schematics, photos and test results.", skills: ["Project Documentation", "Problem Solving"] },
      { stage: "Get job-ready", title: "Accreditation, internships and safety", description: "Plan for an accredited degree and professional registration (PEC in Pakistan), learn electrical safety standards, join IEEE, and do summer internships.", skills: ["Engineering Degree", "Electrical Safety", "Teamwork"] },
    ],
  },
];

export interface SeedResource {
  career: string | null;
  title: string;
  url: string;
  type: string;
  provider: string;
  level: string;
  is_free: boolean;
  description: string;
  tags: string[];
}

export const RESOURCES: SeedResource[] = [
  // General
  { career: null, title: "roadmap.sh — career roadmaps", url: "https://roadmap.sh", type: "roadmap", provider: "roadmap.sh", level: "beginner", is_free: true, description: "Community-built, step-by-step roadmaps for developer, data, design and DevOps careers.", tags: ["roadmap", "career planning"] },
  { career: null, title: "GitHub Skills", url: "https://skills.github.com", type: "course", provider: "GitHub", level: "beginner", is_free: true, description: "Short interactive courses that teach Git, GitHub, pull requests and GitHub Actions inside real repositories.", tags: ["git", "github"] },
  { career: null, title: "GitHub Student Developer Pack", url: "https://education.github.com/pack", type: "tool", provider: "GitHub Education", level: "beginner", is_free: true, description: "Free developer tools, cloud credits and courses for verified students.", tags: ["students", "tools"] },
  { career: null, title: "DigiSkills.pk free online training", url: "https://digiskills.pk", type: "course", provider: "Government of Pakistan", level: "beginner", is_free: true, description: "Free government-run online courses in freelancing, digital marketing, graphic design, WordPress and more, with certificates.", tags: ["pakistan", "freelancing", "certificate"] },
  { career: null, title: "Khan Academy", url: "https://www.khanacademy.org", type: "course", provider: "Khan Academy", level: "beginner", is_free: true, description: "Free lessons in maths, science, computing and economics — ideal for strengthening foundations at school level.", tags: ["maths", "science", "foundations"] },
  { career: null, title: "Google Career Certificates", url: "https://grow.google/certificates/", type: "certification", provider: "Google", level: "beginner", is_free: false, description: "Job-focused certificates in data analytics, UX design, IT support, cybersecurity and digital marketing. Financial aid is often available through Coursera.", tags: ["certificate", "career change"] },
  { career: null, title: "Microsoft Learn", url: "https://learn.microsoft.com/en-us/training/", type: "course", provider: "Microsoft", level: "beginner", is_free: true, description: "Free self-paced modules on Azure, Power BI, programming and AI, plus preparation for Microsoft certifications.", tags: ["cloud", "certificate"] },

  // Software development
  { career: "software-development", title: "CS50x: Introduction to Computer Science", url: "https://cs50.harvard.edu/x/", type: "course", provider: "Harvard", level: "beginner", is_free: true, description: "Harvard's famous intro to computer science covering C, Python, SQL, web basics and problem solving.", tags: ["computer science", "python", "c"] },
  { career: "software-development", title: "freeCodeCamp curriculum", url: "https://www.freecodecamp.org/learn", type: "certification", provider: "freeCodeCamp", level: "beginner", is_free: true, description: "Thousands of hours of free interactive lessons and free certifications in responsive web design, JavaScript, APIs and more.", tags: ["web development", "javascript", "certificate"] },
  { career: "software-development", title: "The Odin Project", url: "https://www.theodinproject.com", type: "course", provider: "The Odin Project", level: "beginner", is_free: true, description: "Project-based full-stack curriculum (JavaScript or Ruby on Rails) that has you build and ship real projects.", tags: ["full stack", "javascript", "projects"] },
  { career: "software-development", title: "Full Stack Open", url: "https://fullstackopen.com/en/", type: "course", provider: "University of Helsinki", level: "intermediate", is_free: true, description: "Modern web development with React, Node.js, REST/GraphQL, testing and TypeScript.", tags: ["react", "node.js", "typescript"] },
  { career: "software-development", title: "MDN: Learn web development", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development", type: "tutorial", provider: "Mozilla", level: "beginner", is_free: true, description: "The reference guide to HTML, CSS and JavaScript from the team behind Firefox.", tags: ["html", "css", "javascript"] },
  { career: "software-development", title: "Frontend Developer roadmap", url: "https://roadmap.sh/frontend", type: "roadmap", provider: "roadmap.sh", level: "beginner", is_free: true, description: "Visual roadmap of what to learn to become a frontend developer.", tags: ["frontend", "roadmap"] },
  { career: "software-development", title: "Backend Developer roadmap", url: "https://roadmap.sh/backend", type: "roadmap", provider: "roadmap.sh", level: "beginner", is_free: true, description: "Visual roadmap of languages, databases, APIs and infrastructure for backend developers.", tags: ["backend", "roadmap"] },
  { career: "software-development", title: "The Missing Semester of Your CS Education", url: "https://missing.csail.mit.edu", type: "course", provider: "MIT", level: "beginner", is_free: true, description: "Command line, shell scripting, editors, Git and debugging — the practical tools courses often skip.", tags: ["command line", "git", "tools"] },
  { career: "software-development", title: "Exercism", url: "https://exercism.org", type: "tool", provider: "Exercism", level: "beginner", is_free: true, description: "Free coding exercises in 70+ languages with optional human mentoring.", tags: ["practice", "programming"] },
  { career: "software-development", title: "LeetCode", url: "https://leetcode.com", type: "tool", provider: "LeetCode", level: "intermediate", is_free: true, description: "Practice data structures and algorithms problems used in technical interviews.", tags: ["interviews", "algorithms"] },
  { career: "software-development", title: "AWS Certified Cloud Practitioner", url: "https://aws.amazon.com/certification/certified-cloud-practitioner/", type: "certification", provider: "Amazon Web Services", level: "beginner", is_free: false, description: "Entry-level cloud certification; free training is available, the exam is paid.", tags: ["cloud", "aws", "certificate"] },

  // Data science
  { career: "data-science", title: "Kaggle Learn", url: "https://www.kaggle.com/learn", type: "course", provider: "Kaggle", level: "beginner", is_free: true, description: "Short, free hands-on courses: Python, pandas, SQL, data visualisation, machine learning and deep learning, with certificates.", tags: ["python", "pandas", "machine learning"] },
  { career: "data-science", title: "Google Data Analytics Professional Certificate", url: "https://www.coursera.org/professional-certificates/google-data-analytics", type: "certification", provider: "Google / Coursera", level: "beginner", is_free: false, description: "Beginner certificate covering spreadsheets, SQL, Tableau and R for data analyst roles. Financial aid available.", tags: ["data analyst", "sql", "tableau", "certificate"] },
  { career: "data-science", title: "Machine Learning Specialization (Andrew Ng)", url: "https://www.coursera.org/specializations/machine-learning-introduction", type: "course", provider: "DeepLearning.AI / Stanford", level: "intermediate", is_free: false, description: "The classic intro to machine learning: regression, classification, neural networks and recommender systems. Audit option available.", tags: ["machine learning", "python"] },
  { career: "data-science", title: "Practical Deep Learning for Coders", url: "https://course.fast.ai", type: "course", provider: "fast.ai", level: "intermediate", is_free: true, description: "Top-down, code-first deep learning course using PyTorch.", tags: ["deep learning", "pytorch"] },
  { career: "data-science", title: "Python for Everybody", url: "https://www.py4e.com", type: "course", provider: "Dr. Charles Severance", level: "beginner", is_free: true, description: "Gentle intro to Python and data handling for complete beginners.", tags: ["python", "beginner"] },
  { career: "data-science", title: "SQLBolt", url: "https://sqlbolt.com", type: "tutorial", provider: "SQLBolt", level: "beginner", is_free: true, description: "Interactive SQL lessons you can finish in an afternoon.", tags: ["sql"] },
  { career: "data-science", title: "Khan Academy: Statistics and Probability", url: "https://www.khanacademy.org/math/statistics-probability", type: "course", provider: "Khan Academy", level: "beginner", is_free: true, description: "Free statistics and probability lessons with practice exercises.", tags: ["statistics", "probability"] },
  { career: "data-science", title: "3Blue1Brown: Essence of Linear Algebra", url: "https://www.3blue1brown.com/topics/linear-algebra", type: "video", provider: "3Blue1Brown", level: "beginner", is_free: true, description: "Visual, intuitive video series on vectors, matrices and transformations used throughout ML.", tags: ["linear algebra", "maths"] },
  { career: "data-science", title: "AI and Data Scientist roadmap", url: "https://roadmap.sh/ai-data-scientist", type: "roadmap", provider: "roadmap.sh", level: "beginner", is_free: true, description: "Step-by-step map of maths, programming and ML topics for data science.", tags: ["roadmap", "data science"] },
  { career: "data-science", title: "Microsoft Power BI Data Analyst (PL-300)", url: "https://learn.microsoft.com/en-us/credentials/certifications/data-analyst-associate/", type: "certification", provider: "Microsoft", level: "intermediate", is_free: false, description: "Industry certification for Power BI; free learning path, paid exam.", tags: ["power bi", "certificate"] },

  // Design
  { career: "ui-ux-design", title: "Google UX Design Professional Certificate", url: "https://www.coursera.org/professional-certificates/google-ux-design", type: "certification", provider: "Google / Coursera", level: "beginner", is_free: false, description: "Beginner UX certificate covering research, wireframes, prototypes in Figma and building a portfolio. Financial aid available.", tags: ["ux", "figma", "certificate"] },
  { career: "ui-ux-design", title: "Figma Help Center & tutorials", url: "https://help.figma.com", type: "tutorial", provider: "Figma", level: "beginner", is_free: true, description: "Official guides to frames, auto layout, components and prototyping in Figma.", tags: ["figma", "ui"] },
  { career: "ui-ux-design", title: "Canva Design School", url: "https://www.canva.com/designschool/", type: "course", provider: "Canva", level: "beginner", is_free: true, description: "Free short courses on design basics, branding and social media graphics.", tags: ["graphic design", "canva", "branding"] },
  { career: "ui-ux-design", title: "Laws of UX", url: "https://lawsofux.com", type: "article", provider: "Jon Yablonski", level: "beginner", is_free: true, description: "Psychology principles every designer should know, explained simply.", tags: ["ux", "psychology"] },
  { career: "ui-ux-design", title: "Material Design 3", url: "https://m3.material.io", type: "article", provider: "Google", level: "intermediate", is_free: true, description: "Google's design system: components, colour, typography and accessibility guidance.", tags: ["design systems", "ui"] },
  { career: "ui-ux-design", title: "Apple Human Interface Guidelines", url: "https://developer.apple.com/design/human-interface-guidelines", type: "article", provider: "Apple", level: "intermediate", is_free: true, description: "Apple's guidance for designing apps across iPhone, iPad, Mac and more.", tags: ["design systems", "mobile"] },
  { career: "ui-ux-design", title: "UX Design roadmap", url: "https://roadmap.sh/ux-design", type: "roadmap", provider: "roadmap.sh", level: "beginner", is_free: true, description: "What to learn, in order, to become a UX designer.", tags: ["ux", "roadmap"] },
  { career: "ui-ux-design", title: "Behance", url: "https://www.behance.net", type: "community", provider: "Adobe", level: "beginner", is_free: true, description: "Publish your design portfolio and study case studies from professionals.", tags: ["portfolio", "community"] },
  { career: "ui-ux-design", title: "Dribbble", url: "https://dribbble.com", type: "community", provider: "Dribbble", level: "beginner", is_free: true, description: "Design inspiration, portfolio hosting and freelance design jobs.", tags: ["portfolio", "inspiration"] },
  { career: "ui-ux-design", title: "Interaction Design Foundation", url: "https://www.interaction-design.org", type: "course", provider: "IxDF", level: "intermediate", is_free: false, description: "In-depth UX courses by membership; many articles in its literature section are free.", tags: ["ux", "research"] },

  // Digital marketing
  { career: "digital-marketing", title: "HubSpot Academy", url: "https://academy.hubspot.com", type: "certification", provider: "HubSpot", level: "beginner", is_free: true, description: "Free certifications in inbound marketing, content marketing, email marketing, SEO and social media.", tags: ["certificate", "inbound", "content marketing"] },
  { career: "digital-marketing", title: "Google Skillshop", url: "https://skillshop.withgoogle.com", type: "certification", provider: "Google", level: "beginner", is_free: true, description: "Free official training and certifications for Google Ads and Google Analytics.", tags: ["google ads", "google analytics", "certificate"] },
  { career: "digital-marketing", title: "Meta Blueprint", url: "https://www.facebookblueprint.com", type: "course", provider: "Meta", level: "beginner", is_free: true, description: "Free courses on Facebook and Instagram advertising; certification exams are paid.", tags: ["meta ads", "social media"] },
  { career: "digital-marketing", title: "Google SEO Starter Guide", url: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide", type: "article", provider: "Google Search Central", level: "beginner", is_free: true, description: "Google's own introduction to how search works and how to help your pages rank.", tags: ["seo"] },
  { career: "digital-marketing", title: "Moz Beginner's Guide to SEO", url: "https://moz.com/beginners-guide-to-seo", type: "article", provider: "Moz", level: "beginner", is_free: true, description: "Detailed, well-known guide to keyword research, on-page SEO and link building.", tags: ["seo"] },
  { career: "digital-marketing", title: "Semrush Academy", url: "https://www.semrush.com/academy/", type: "course", provider: "Semrush", level: "beginner", is_free: true, description: "Free courses and exams on SEO, content marketing, PPC and competitive research.", tags: ["seo", "ppc", "certificate"] },
  { career: "digital-marketing", title: "Mailchimp marketing resources", url: "https://mailchimp.com/resources/", type: "article", provider: "Mailchimp", level: "beginner", is_free: true, description: "Guides on email marketing, audience building and small-business marketing.", tags: ["email marketing"] },

  // Electrical engineering
  { career: "electrical-engineering", title: "MIT 6.002 Circuits and Electronics", url: "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/", type: "course", provider: "MIT OpenCourseWare", level: "intermediate", is_free: true, description: "Complete MIT course with lectures, notes and problem sets on circuit analysis and electronics.", tags: ["circuit analysis", "electronics"] },
  { career: "electrical-engineering", title: "All About Circuits textbook", url: "https://www.allaboutcircuits.com/textbook/", type: "book", provider: "All About Circuits", level: "beginner", is_free: true, description: "Free online textbook covering DC, AC, semiconductors and digital circuits.", tags: ["circuits", "textbook"] },
  { career: "electrical-engineering", title: "Khan Academy: Electrical Engineering", url: "https://www.khanacademy.org/science/electrical-engineering", type: "course", provider: "Khan Academy", level: "beginner", is_free: true, description: "Free intro lessons on circuit analysis, electronics and signals.", tags: ["circuits", "beginner"] },
  { career: "electrical-engineering", title: "NPTEL engineering courses", url: "https://nptel.ac.in", type: "course", provider: "IITs / NPTEL", level: "intermediate", is_free: true, description: "Free university-level video courses in power systems, control, electronics and more, with optional paid certification exams.", tags: ["power systems", "control systems"] },
  { career: "electrical-engineering", title: "Arduino documentation", url: "https://docs.arduino.cc", type: "tutorial", provider: "Arduino", level: "beginner", is_free: true, description: "Official tutorials for building and programming microcontroller projects.", tags: ["arduino", "embedded", "microcontrollers"] },
  { career: "electrical-engineering", title: "KiCad EDA", url: "https://www.kicad.org", type: "tool", provider: "KiCad", level: "intermediate", is_free: true, description: "Free, open-source schematic and PCB design software with documentation and tutorials.", tags: ["pcb design", "kicad"] },
  { career: "electrical-engineering", title: "Falstad circuit simulator", url: "https://www.falstad.com/circuit/", type: "tool", provider: "Paul Falstad", level: "beginner", is_free: true, description: "Interactive in-browser circuit simulator that visualises current and voltage.", tags: ["simulation", "circuits"] },
  { career: "electrical-engineering", title: "MATLAB Onramp (MATLAB Academy)", url: "https://matlabacademy.mathworks.com", type: "course", provider: "MathWorks", level: "beginner", is_free: true, description: "Free self-paced intro courses to MATLAB and Simulink.", tags: ["matlab", "simulink"] },
  { career: "electrical-engineering", title: "Pakistan Engineering Council", url: "https://www.pec.org.pk", type: "certification", provider: "PEC", level: "advanced", is_free: false, description: "Regulator for engineering in Pakistan: accredited programmes and registration required to practise as an engineer.", tags: ["pakistan", "accreditation", "registration"] },
  { career: "electrical-engineering", title: "IEEE", url: "https://www.ieee.org", type: "community", provider: "IEEE", level: "beginner", is_free: false, description: "The largest professional association for electrical engineers; student branches run events, competitions and networking.", tags: ["community", "networking"] },
];
