interface NewsSectionHeaderProps {
  eyebrow: string;
  title: string;
  headingId?: string;
  description?: string;
}

export default function NewsSectionHeader({
  eyebrow,
  title,
  headingId,
  description,
}: NewsSectionHeaderProps) {
  return (
    <div className="news-section-head" data-news-reveal>
      <div className="news-section-copy">
        <span className="news-eyebrow">{eyebrow}</span>
        <h2 id={headingId}>{title}</h2>
        {description && <p className="news-section-desc">{description}</p>}
      </div>
    </div>
  );
}
