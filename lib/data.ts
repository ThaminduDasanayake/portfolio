export interface Project {
  title: string;
  timeline: string;
  category: string;
  tags: string[];
  demoUrl?: string;
  repoUrl?: string;
  image?: string;
  highlight?: boolean;
  type?: "interactive-widget" | "macbook" | "glodwater" | "image";
}

export interface ExperienceItem {
  year: string;
  role: string;
  organization: string;
  details?: string;
  bullets?: string[];
}

export const PERSONAL_INFO = {
  name: "Thamindu Dasanayake",
  link: "https://thamindu.runs-on.dev/",
  handle: "@thamindud",
  brand: "THAMINDU",
  location: "Colombo, Sri Lanka",
  email: "thamindudasanayake@gmail.com",
  roleTitle: "Software Engineer",
  bio: "Software Engineer who loves to experiment, architect resilient systems, and build intuitive digital products with Next.js, TypeScript, Node.js, and AI workflows.",
  availability: "Available for interesting projects & engineering roles",
};

export const CURRENT_FOCUS = "Building Chromaline and exploring AI pipelines.";

export const SOCIAL_LINKS = [
  { name: "GitHub", url: "https://github.com/ThaminduDasanayake" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/thamindu-dasanayake/" },
  { name: "Instagram", url: "https://www.instagram.com/thamindudasanayake/" },
  { name: "X", url: "" },
];

export const SELECTED_PROJECTS: Project[] = [
  {
    title: "Chromaline",
    timeline: "October 2026",
    category: "UI Component Library",
    tags: ["Next.js", "UI", "Components"],
    demoUrl: "https://chromaline.vercel.app/",
    repoUrl: "https://github.com/ThaminduDasanayake/chromaline",
    // image: "/projects/stock-app.webp",
    type: "image",
  },
  {
    title: "Syntax Stash",
    timeline: "May 2026",
    category: "Full-Stack SaaS",
    tags: ["Next.js", "Drizzle", "Neon", "Postgres"],
    demoUrl: "https://syntax-stash.vercel.app",
    repoUrl: "https://github.com/ThaminduDasanayake/syntax-stash",
    // image: "/projects/stock-app.webp",
    type: "image",
  },
  {
    title: "Roomify - 3D Interior AI",
    timeline: "Feb 2026",
    category: "AI & Spatial Rendering",

    tags: ["React Router", "TypeScript", "Puter.js", "Tailwind CSS"],
    demoUrl: "https://roomify-2.vercel.app",
    repoUrl: "https://github.com/ThaminduDasanayake/roomify",
    image: "/projects/roomify.webp",
    type: "image",
  },
  {
    title: "MacBook Landing Page",
    timeline: "Dec 2025",
    category: "Creative Dev & Animation",
    tags: ["React", "TypeScript", "GSAP", "Tailwind CSS"],
    demoUrl: "https://gsap-mac-book-landing.vercel.app",
    repoUrl: "https://github.com/ThaminduDasanayake/GSAP_MacBook_landing",
    image: "/projects/macbook-landing.webp",
    type: "image",
  },
  {
    title: "Opaline Cocktail Lounge",
    timeline: "Dec 2025",
    category: "Hospitality & Creative Motion",
    tags: ["React", "Vite.js", "GSAP", "Tailwind CSS"],
    demoUrl: "https://opaline-cocktail-bar.vercel.app",
    repoUrl: "https://github.com/ThaminduDasanayake/cocktails",
    image: "/projects/opaline-bar.webp",
    type: "image",
  },
  {
    title: "Signalist - Stock Tracker App",
    timeline: "Sep 2025",
    category: "Full-Stack SaaS",
    tags: ["Next.js", "Inngest", "MongoDB", "Nodemailer"],
    demoUrl: "stock-tracker-app-signalist.vercel.app",
    repoUrl: "https://github.com/ThaminduDasanayake/stock-tracker-app",
    image: "/projects/stock-app.webp",
    type: "image",
  },
];

export const EXPERIENCE_MILESTONES: ExperienceItem[] = [
  {
    year: "2023 — 2026",
    role: "BEng (Hons) Software Engineering",
    organization: "IIT / University of Westminster",
    details:
      "Specializing in distributed systems, resilient backend architectures, and AI optimization algorithms.",
  },
  {
    year: "2025",
    role: "Full Stack Developer",
    organization: "Freelance & Independent Client Work",
    details:
      "Crafted modern web solutions for commercial clients (CeyFish), configured Vercel CI/CD pipelines, and built high-conversion UI/UX.",
  },
  {
    year: "2024 - 2025",
    role: "Software Engineering Intern",
    organization: "SLT Mobitel (Pvt) Ltd",
    details:
      "Enterprise BCMS development with MERN stack. Digitized multi-level approval workflows and interactive hierarchy call-trees.",
  },
];
