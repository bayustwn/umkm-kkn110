interface UmkmSectionHeaderProps {
  eyebrow: string;
  title: string;
  headingId?: string;
  description?: string;
}

export default function UmkmSectionHeader({
  eyebrow,
  title,
  headingId,
  description,
}: UmkmSectionHeaderProps) {
  return (
    <div className="uk-section-head" data-uk-reveal>
      <div className="uk-section-copy">
        <span className="uk-eyebrow">{eyebrow}</span>
        <h2 id={headingId}>{title}</h2>
        {description && <p className="uk-section-desc">{description}</p>}
      </div>
    </div>
  );
}
