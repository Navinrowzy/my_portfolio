import Image from "next/image";
import { profile } from "@/data/portfolio";
import Reveal from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";
import CountUp from "./ui/CountUp";

export default function About() {
  return (
    <section id="about" className="section">
      <div className="container">
        <SectionHeading eyebrow="About" title="A developer who ships" subtitle="Enterprise apps, APIs and automation, built with care." />

        <div className="row align-items-center g-4 g-lg-5">
          <div className="col-12 col-md-5 col-lg-4">
            <Reveal className="avatar-wrap mx-auto" variant="zoom" skeleton="avatar">
              <div className="avatar-ring">
                <Image
                  src="/profile.jpg"
                  alt={`Portrait of ${profile.name}`}
                  width={720}
                  height={720}
                  className="avatar-img"
                  sizes="(max-width: 768px) 70vw, 320px"
                />
              </div>
            </Reveal>
          </div>

          <div className="col-12 col-md-7 col-lg-8">
            <Reveal delay={80} variant="right" skeleton="text">
              {profile.about.map((p) => (
                <p key={p} className="about-text">
                  {p}
                </p>
              ))}
            </Reveal>

            <Reveal delay={120}>
              <div className="row g-3 mt-1">
                {profile.stats.map((s) => (
                  <div className="col-4" key={s.label}>
                    <div className="stat-card">
                      <div className="stat-value">
                        <CountUp to={s.to} decimals={s.decimals} step={s.step} suffix={s.suffix} />
                      </div>
                      <div className="stat-label">{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="meta-line mt-4 mb-0">
                <i className="bi bi-geo-alt me-2" />
                {profile.location}
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
