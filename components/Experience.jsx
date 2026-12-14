import { experience } from "@/data/portfolio";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";
import ExperienceItem from "./ExperienceItem";

export default function Experience() {
  return (
    <section id="experience" className="section">
      <div className="container">
        <SectionHeading eyebrow="Experience" title="Where I have worked" subtitle="4.3 years across healthcare, enterprise and automation projects." />
        <div className="row justify-content-center">
          <div className="col-12 col-xl-10">
            <div className="timeline">
              {experience.map((e) => (
                <Reveal key={e.company} variant="left" skeleton="card">
                  <ExperienceItem {...e} />
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
