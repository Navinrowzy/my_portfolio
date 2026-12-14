export default function TagList({ tags = [] }) {
  return (
    <ul className="tag-list list-unstyled d-flex flex-wrap gap-2 mb-0">
      {tags.map((t) => (
        <li key={t} className="tag">
          {t}
        </li>
      ))}
    </ul>
  );
}
