import { education } from "@/data/portfolio";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";

export default function Education() {
  return (
    <section id="education" className="section">
      <div className="container">
        <SectionHeading eyebrow="Education" title="Academic background" />
        <div className="row g-3 g-lg-4 justify-content-center">
          {education.map((e, i) => (
            <div className="col-12 col-md-6 col-xl-5" key={e.degree}>
              <Reveal delay={i * 120} className="h-100" variant={i % 2 === 0 ? "left" : "right"} skeleton="card">
                <article className="card-surface h-100">
                  <div className="icon-badge mb-3">
                    <i className="bi bi-mortarboard" />
                  </div>
                  <h3 className="card-title-sm">{e.degree}</h3>
                  <p className="company mb-1">{e.school}</p>
                  <p className="meta-line mb-0">
                    {e.place} <span className="sep">|</span> {e.years} <span className="sep">|</span> {e.score}
                  </p>
                </article>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
