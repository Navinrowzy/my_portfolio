import Reveal from "./Reveal";

export default function SectionHeading({ eyebrow, title, subtitle }) {
  return (
    <Reveal className="section-heading text-center mb-5">
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="section-title">{title}</h2>
      {subtitle ? <p className="section-subtitle mx-auto">{subtitle}</p> : null}
    </Reveal>
  );
}
