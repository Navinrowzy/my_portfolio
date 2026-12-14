import TagList from "./ui/TagList";

export default function ProjectCard({ icon, title, text, tags }) {
  return (
    <article className="card-surface project-card h-100">
      <div className="icon-badge mb-3">
        <i className={`bi ${icon}`} />
      </div>
      <h3 className="card-title-sm">{title}</h3>
      <p className="card-text-muted">{text}</p>
      <div className="mt-auto">
        <TagList tags={tags} />
      </div>
    </article>
  );
}
