import TagList from "./ui/TagList";

export default function ExperienceItem({ role, company, period, location, points, tags }) {
  return (
    <article className="timeline-item">
      <span className="timeline-dot" aria-hidden="true" />
      <div className="card-surface">
        <div className="d-flex flex-column flex-md-row justify-content-between gap-1 mb-2">
          <div>
            <h3 className="card-title-sm mb-0">{role}</h3>
            <p className="company mb-0">{company}</p>
          </div>
          <div className="text-md-end">
            <span className="period">{period}</span>
            <div className="meta-line small">{location}</div>
          </div>
        </div>
        <ul className="point-list">
          {points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <TagList tags={tags} />
      </div>
    </article>
  );
}
