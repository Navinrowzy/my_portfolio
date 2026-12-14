import TagList from "./ui/TagList";

export default function SkillCard({ icon, title, items }) {
  return (
    <article className="card-surface h-100">
      <div className="icon-badge mb-3">
        <i className={`bi ${icon}`} />
      </div>
      <h3 className="card-title-sm">{title}</h3>
      <TagList tags={items} />
    </article>
  );
}
