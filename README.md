# Navin Kumar K - Portfolio (Next.js + Bootstrap + Three.js)

Component-based portfolio built with **Next.js (App Router)**, **Bootstrap 5** and a small **three.js** animated character.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # production
```

## Structure

```
app/            layout.js, page.js, globals.css (theme + responsive rules)
components/     Navbar, Hero, About, Skills, Experience, Projects, Education, Contact, Footer
                SkillCard, ExperienceItem, ProjectCard (reusable cards)
                HumanScene.jsx (three.js developer) + HumanSceneLoader.jsx (client-only loader)
                TypedRole (terminal-style typewriter), PageLoader (skeleton screen), ScrollProgress
                ui/  Reveal (scroll animation + skeleton loading), CountUp (step counter),
                     SectionHeading, TagList
data/portfolio.js   ALL content: profile, skills, experience, projects, education
lib/contact.js      WhatsApp (wa.me) and mailto link builders
public/             profile.jpg, Navin_Kumar_K_Resume.docx
```

## Customize

- **Text, skills, projects, phone, email:** edit `data/portfolio.js` (WhatsApp number = country code + digits, no `+`).
- **Photo / resume:** replace `public/profile.jpg` and `public/Navin_Kumar_K_Resume.docx`.
- **3D character colours** (skin, hair, shirt, jeans, accent): `COLORS` at the top of `components/HumanScene.jsx`.
- **Theme colours:** CSS variables at the top of `app/globals.css`.
- **Fix before publishing:** the Tevatel internship dates in `data/portfolio.js` overlap V2E (marked TODO).

## Responsive targets

Phone (<576px), tablet (768px), laptop (>=992px), mini laptop (1440x900, short screens) and large desktop (>=1600px). Hero fits one screen on 1440x900.

## Features

- **Hero:** developer with headphones + glasses standing at a desk with a laptop and coffee mug (steam), code typed live in a floating window, terminal panel, head and body lean towards the pointer. Typewriter role line.
- **Look:** teal hoodie with the hood up (brim, drawstrings), headphones over the hood, glasses. Colours are in `COLORS` at the top of `components/HumanScene.jsx` (`hoodie`, `hoodieLight`, `skin`, ...).
- **Movement:** he stays in his base pose (typing at the laptop) with one friendly wave on load. Wave, Stretch, Nod and Coffee (he grabs the mug, takes two sips, puts it back) run when you press a button or click/tap him. To bring back auto-play, add ids to `AUTO_ORDER` in `components/HumanScene.jsx`.
- **Clean URLs:** nav, footer and scroll-cue links scroll smoothly **without** adding `#section` to the address bar (`lib/scroll.js`, `components/ui/SectionLink.jsx`).
- **Controls:** the action buttons are hidden by default. The small "Controls" toggle under the scene shows/hides them (the choice is remembered).
- **Step counters:** About stats count up in steps when scrolled into view (`stats` in `data/portfolio.js`: `to`, `step`, `decimals`, `suffix`).
- **Skeleton loading:** a skeleton page loader on first load (waits for the 3D scene), and each card/section shows a shimmer skeleton as it scrolls into view before the content loads (`<Reveal skeleton="card|text|avatar" variant="up|left|right|zoom">`).
- **Scroll progress bar** at the top and per-section slide/zoom reveals.

## WhatsApp greetings

Every WhatsApp button (navbar, hero, footer, contact card) opens the chat with a **random friendly greeting**
(`WhatsAppLink` picks a new one on hover/tap/click). In the contact form, visitors can choose a motive
(Job opportunity, Project / Freelance, Collaboration, Just saying hi, Tech question, or Surprise me) and press
"New greeting" to shuffle. Add or edit messages in `MOTIVES` inside `lib/contact.js`; `{greet}` becomes
Good morning / afternoon / evening from the visitor's local time.

## Animation notes

Hero uses a light staggered fade-in; the 3D character blinks, breathes, waves every few seconds and its head follows the pointer. Rendering pauses when off-screen or the tab is hidden, and `prefers-reduced-motion` shows a still pose. If WebGL is unavailable the profile photo is shown instead.

## Static hosting

For GitHub Pages / any static host, set `output: "export"` and `images: { unoptimized: true }` in `next.config.mjs`, then `npm run build` (output in `out/`).
