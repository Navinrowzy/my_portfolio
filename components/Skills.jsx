import { skillGroups } from "@/data/portfolio";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";
import SkillCard from "./SkillCard";

export default function Skills() {
  return (
    <section id="skills" className="section section-alt">
      <div className="container">
        <SectionHeading eyebrow="Skills" title="Technical toolkit" subtitle="The languages, frameworks and tools I work with every day." />
        <div className="row g-3 g-lg-4">
          {skillGroups.map((g, i) => (
            <div className="col-12 col-sm-6 col-xl-3" key={g.title}>
              <Reveal delay={(i % 4) * 90} className="h-100" variant="zoom" skeleton="card">
                <SkillCard {...g} />
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
