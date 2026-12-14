import { profile } from "@/data/portfolio";

/** Safe, fixed text used for server-rendered links (random text is picked on interaction). */
export const DEFAULT_WA_TEXT = `Hi ${profile.firstName}, I saw your portfolio and would like to connect.`;

export function whatsappLink(text = DEFAULT_WA_TEXT) {
  return `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function mailLink(subject = "Hello from your portfolio", body = "") {
  const q = [`subject=${encodeURIComponent(subject)}`];
  if (body) q.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${profile.email}?${q.join("&")}`;
}

/* ---------------------------------------------------------------------------
 * Random greeting messages for the WhatsApp chat.
 * Written from the VISITOR's point of view. {greet} becomes "Good morning /
 * afternoon / evening" based on the visitor's local time.
 * Edit, add or remove messages freely.
 * ------------------------------------------------------------------------- */
export const MOTIVES = [
  {
    id: "hire",
    label: "Job opportunity",
    icon: "bi-briefcase",
    messages: [
      "{greet} Navin! I found your portfolio and we have a .NET / Python developer opening that looks like a great fit. Can we have a quick chat?",
      "Hi Navin, your ASP.NET Core and Django experience caught my eye. We're hiring and I'd love to share the role with you. Are you open to it?",
      "Hello Navin! Your portfolio impressed me. Do you have a few minutes to discuss a job opportunity?",
      "Hey Navin, great portfolio! We're looking for a full-stack developer with .NET and Python skills. Interested in hearing more?",
    ],
  },
  {
    id: "project",
    label: "Project / Freelance",
    icon: "bi-laptop",
    messages: [
      "{greet} Navin! I have a web app project and I think you're the right developer for it. When can we talk through the details?",
      "Hi Navin, I need help building an API and dashboard, and I liked your work. Are you available for a project?",
      "Hello Navin! Could you help us build a custom business application? I'd love to share the requirements.",
      "Hey Navin, your projects look solid. I'd like to discuss a freelance or contract opportunity with you.",
    ],
  },
  {
    id: "collab",
    label: "Collaboration",
    icon: "bi-people",
    messages: [
      "{greet} Navin! Loved your portfolio and the 3D developer on the home page. Would you be up for collaborating on something?",
      "Hi Navin, I'm working on a side project with .NET and Python and would value your input. Want to team up?",
      "Hello Navin! Let's connect. I think we could build something great together.",
    ],
  },
  {
    id: "hello",
    label: "Just saying hi",
    icon: "bi-emoji-smile",
    messages: [
      "{greet} Navin! 👋 Just dropped by your portfolio. Great work, keep building!",
      "Hey Navin, wonderful portfolio! Wishing you great success ahead 🚀",
      "Hi Navin! Your portfolio is awesome. Keep shipping great things 💻",
      "Hello Navin, stopping by to say hi and cheer you on. Keep going, you're doing great! 🌟",
    ],
  },
  {
    id: "question",
    label: "Tech question",
    icon: "bi-question-circle",
    messages: [
      "{greet} Navin! I have a quick question about ASP.NET Core / Django. Do you have a minute?",
      "Hi Navin, could I ask your advice on API design and authentication (SSO)? I'd really appreciate it.",
      "Hello Navin! I'm learning .NET and Python and your portfolio inspired me. Could you share a tip or two?",
    ],
  },
];

export function timeGreeting(date = new Date()) {
  const h = date.getHours();
  if (h < 5) return "Hello";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/**
 * Returns a random greeting. Pass a motive id to stay within one motive
 * ("any" or undefined = all). `avoid` is a message that should not repeat.
 */
export function randomMessage(motiveId = "any", avoid = "") {
  const pool =
    motiveId === "any" || !MOTIVES.some((m) => m.id === motiveId)
      ? MOTIVES.flatMap((m) => m.messages)
      : MOTIVES.find((m) => m.id === motiveId).messages;
  const greet = timeGreeting();
  const fill = (t) => t.replace("{greet}", greet);
  const filled = pool.map(fill);
  const choices = filled.filter((m) => m !== avoid);
  return pick(choices.length ? choices : filled);
}

export function randomWhatsappLink(motiveId = "any") {
  return whatsappLink(randomMessage(motiveId));
}
