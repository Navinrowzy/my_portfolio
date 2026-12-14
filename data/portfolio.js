// Single source of truth for all portfolio content.
// Edit this file to change text, links, skills, experience or projects.

export const profile = {
  name: "Navin Kumar K",
  firstName: "Navin",
  role: "Software Developer",
  headline: ".NET & Python Django",
  location: "Chennai, Tamil Nadu, India",
  email: "navinkumark846@gmail.com",
  phone: "+91 9080279503",
  whatsapp: "919080279503", // country code + number, digits only
  resumeUrl: "/Navin_Kumar_K_Resume.docx",
  intro:
    "I build secure, scalable enterprise web apps, APIs and desktop tools with ASP.NET Core, Python (Django, FastAPI) and SQL Server, and I use AI-assisted development to ship quality faster.",
  chips: ["ASP.NET Core", "Web API", "Django", "FastAPI", "WPF / WinForms"],
  about: [
    "I am a Software Developer with 4.3 years of experience building and maintaining enterprise web, API and desktop applications using C#, ASP.NET Core, MVC, WinForms, WPF and Python (Django, FastAPI).",
    "My work spans healthcare applications, Identity & Access Management (Single Sign-On), Microsoft Graph API integrations, SQL Server, MongoDB and Swagger-documented REST APIs.",
    "I resolve production issues, collaborate across teams, and have received multiple client appreciations for timely and reliable delivery. I use Claude and vibe coding to build quality applications faster.",
  ],
  roles: ["Software Developer", ".NET Developer", "Python Django Developer", "Web API Developer"],
  // Step counters (count up when scrolled into view)
  stats: [
    { to: 4.3, decimals: 1, step: 0.1, suffix: "+", label: "Years experience" },
    { to: 4, decimals: 0, step: 1, suffix: "", label: "Companies" },
    { to: 10, decimals: 0, step: 1, suffix: "", label: "Key projects" },
  ],
};

export const skillGroups = [
  { icon: "bi-code-slash", title: "Languages", items: ["C#", "Python", "JavaScript (ES6)", "SQL"] },
  {
    icon: "bi-window-stack",
    title: ".NET",
    items: ["ASP.NET Core", "ASP.NET MVC", "ASP.NET Web API", "Entity Framework Core", "WinForms", "WPF"],
  },
  { icon: "bi-boxes", title: "Frameworks", items: ["Django", "FastAPI", "Node.js (Hapi.js)", "Next.js"] },
  {
    icon: "bi-globe2",
    title: "Web & API",
    items: ["HTML", "CSS", "jQuery", "REST APIs", "Swagger", "Postman", "Microsoft Graph API"],
  },
  { icon: "bi-database", title: "Databases", items: ["Microsoft SQL Server", "MongoDB"] },
  {
    icon: "bi-tools",
    title: "Tools",
    items: ["Visual Studio 2019/2022", "VS Code", "Unit Testing", "Deployment Pipelines"],
  },
  { icon: "bi-robot", title: "Automation", items: ["RPA", "Desktop Automation"] },
  { icon: "bi-stars", title: "AI-Assisted Dev", items: ["Claude", "Vibe Coding"] },
];

export const experience = [
  {
    role: "Software Developer",
    company: "Shai Health (Synthesis Healthcare LLP)",
    period: "Sep 2024 – Present",
    location: "Chennai, Tamil Nadu",
    points: [
      "Develop high-performance RESTful APIs in Python (FastAPI) integrated with Microsoft Graph API to retrieve Microsoft Teams meeting details and trigger automated SOS workflows.",
      "Design and build scalable web applications in Python (Django) with backend logic, database models and secure user workflows.",
      "Build reusable Next.js components for blog creation and content management.",
      "Maintain, enhance and support mission-critical enterprise healthcare applications on .NET; resolve complex production issues.",
    ],
    tags: ["FastAPI", "Django", "Next.js", "Graph API", ".NET"],
  },
  {
    role: ".NET Developer",
    company: "Gharuda InfoTech Pvt. Ltd",
    period: "Aug 2023 – Aug 2024",
    location: "Chennai, Tamil Nadu",
    points: [
      "Developed and maintained ASP.NET MVC applications with SQL Server backends, with server-side validation, business logic and secure authentication.",
      "Built RESTful APIs with ASP.NET Core Web API and Entity Framework Core; documented endpoints with Swagger.",
      "Optimized database queries and application performance; collaborated on unit tests and deployment pipelines.",
    ],
    tags: ["ASP.NET Core", "MVC", "EF Core", "SQL Server", "Swagger"],
  },
  {
    role: ".NET Developer",
    company: "V2E Technologies LLP",
    period: "Apr 2022 – Mar 2023",
    location: "Chennai, Tamil Nadu",
    points: [
      "Designed and implemented RPA solutions using .NET WPF.",
      "Developed desktop utilities for printer configuration and process automation.",
    ],
    tags: ["WPF", "RPA", "C#"],
  },
  {
    role: "Junior Backend Developer (Intern)",
    company: "Tevatel (Niddos Tech Solution Pvt. Ltd.)",
    period: "Apr 2022 – Mar 2023", // TODO: confirm internship dates
    location: "Chennai, Tamil Nadu",
    points: [
      "Assisted in Node.js REST API backend development and database operations using MongoDB Compass.",
      "Supported debugging, testing and deployment activities to maintain application reliability.",
    ],
    tags: ["Node.js", "MongoDB"],
  },
];

export const projects = [
  {
    icon: "bi-shield-lock",
    title: "Identity & Access Management (SSO)",
    text: "Single Sign-On system for unified authentication across multiple applications.",
    tags: ["SSO", "Authentication", ".NET"],
  },
  {
    icon: "bi-heart-pulse",
    title: "Medical Coding Capture & Productivity Monitoring",
    text: "Captures medical coding transactions and monitors coder productivity; plus Windows Forms apps for medical coding validation.",
    tags: ["Healthcare", "WinForms", "SQL Server"],
  },
  {
    icon: "bi-diagram-3",
    title: "Root Cause Analysis (RCA) App",
    text: "Process application supporting RCA analysis.",
    tags: ["Process App", "Analysis"],
  },
  {
    icon: "bi-clipboard-check",
    title: "Audit the Auditor",
    text: "Audit-process application plus the One-Flow Production system for audit tracking.",
    tags: ["Audit", "Workflow"],
  },
  {
    icon: "bi-cloud-check",
    title: "Teams & Microsoft Graph Services",
    text: "FastAPI microservices integrated with Microsoft Graph API for Teams meeting data and automated SOS triggers.",
    tags: ["FastAPI", "Graph API"],
  },
  {
    icon: "bi-people",
    title: "HR Scorecard & Attendance",
    text: "HR scorecard and attendance application built with Python Django.",
    tags: ["Django", "Python"],
  },
  {
    icon: "bi-ui-checks",
    title: "Online Assessment Platform",
    text: "Evaluation platform for MCQs and subjective interview scoring.",
    tags: ["Assessment", "Web App"],
  },
  {
    icon: "bi-shop",
    title: "E-Sevai & Rathnam Leathers",
    text: "Web applications with ASP.NET MVC and SQL Server, plus RESTful APIs with ASP.NET Core Web API and EF Core.",
    tags: ["ASP.NET MVC", "Web API", "jQuery"],
  },
  {
    icon: "bi-printer",
    title: "Alfa Dock Automation",
    text: "Workflow automation with RPA and .NET WPF, plus console utilities to automate printer configuration (A4/A3, orientation).",
    tags: ["RPA", "WPF", "Automation"],
  },
  {
    icon: "bi-hdd-network",
    title: "Doocti Cloud Product",
    text: "RESTful APIs with Node.js (Hapi.js) and MongoDB, with custom authentication and logging middleware.",
    tags: ["Node.js", "Hapi.js", "MongoDB"],
  },
];

export const education = [
  { degree: "Master of Computer Applications (MCA)", school: "SA Engineering College", place: "Chennai", years: "2020 – 2022", score: "90%" },
  { degree: "Bachelor of Computer Applications (BCA)", school: "Hindustan College of Arts and Science", place: "Chennai", years: "2017 – 2020", score: "75%" },
];

export const navLinks = [
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#education", label: "Education" },
  { href: "#contact", label: "Contact" },
];
