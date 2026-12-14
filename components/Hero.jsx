import { profile } from "@/data/portfolio";
import { mailLink } from "@/lib/contact";
import WhatsAppLink from "./ui/WhatsAppLink";
import HumanSceneLoader from "./HumanSceneLoader";
import TagList from "./ui/TagList";
import TypedRole from "./TypedRole";
import SectionLink from "./ui/SectionLink";

export default function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-glow" aria-hidden="true" />
      <div className="container">
        <div className="row align-items-center g-4 g-xl-5">
          <div className="col-12 col-lg-6 order-2 order-lg-1">
            <span className="status-pill hero-anim" style={{ "--d": "0ms" }}>
              <span className="status-dot" /> Open to new opportunities
            </span>

            <h1 className="hero-title hero-anim" style={{ "--d": "90ms" }}>
              Hi, I&apos;m <span className="text-gradient">{profile.name}</span>
            </h1>

            <p className="hero-role hero-anim" style={{ "--d": "170ms" }}>
              <span className="prompt" aria-hidden="true">&gt;</span> <TypedRole roles={profile.roles} />
            </p>

            <p className="hero-intro hero-anim" style={{ "--d": "250ms" }}>
              {profile.intro}
            </p>

            <div className="hero-anim mb-4" style={{ "--d": "320ms" }}>
              <TagList tags={profile.chips} />
            </div>

            <div className="d-flex flex-wrap gap-2 gap-sm-3 hero-anim" style={{ "--d": "390ms" }}>
              <WhatsAppLink className="btn btn-accent btn-lg">
                <i className="bi bi-whatsapp me-2" />
                WhatsApp me
              </WhatsAppLink>
              <a className="btn btn-outline-accent btn-lg" href={mailLink()}>
                <i className="bi bi-envelope me-2" />
                Email me
              </a>
              <a className="btn btn-link-muted btn-lg" href={profile.resumeUrl} download>
                <i className="bi bi-download me-2" />
                Resume
              </a>
            </div>
          </div>

          <div className="col-12 col-lg-6 order-1 order-lg-2">
            <div className="hero-scene hero-anim" style={{ "--d": "200ms" }}>
              <HumanSceneLoader />
            </div>
          </div>
        </div>
      </div>

      <SectionLink to="about" className="scroll-cue d-none d-lg-flex" aria-label="Scroll to About section">
        <i className="bi bi-chevron-double-down" />
      </SectionLink>
    </section>
  );
}
