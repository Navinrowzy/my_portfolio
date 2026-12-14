import { projects } from "@/data/portfolio";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";
import ProjectCard from "./ProjectCard";

export default function Projects() {
  return (
    <section id="projects" className="section section-alt">
      <div className="container">
        <SectionHeading eyebrow="Projects" title="Things I have built" subtitle="Enterprise, healthcare and automation applications." />
        <div className="row g-3 g-lg-4 justify-content-center">
          {projects.map((p, i) => (
            <div className="col-12 col-md-6 col-xl-4" key={p.title}>
              <Reveal delay={(i % 3) * 90} className="h-100 d-flex" variant="up" skeleton="card">
                <ProjectCard {...p} />
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
