import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '@/components/icons';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  headingId: string;
  linkTo: string;
  linkLabel: string;
}

export default function SectionHeader({
  eyebrow,
  title,
  headingId,
  linkTo,
  linkLabel,
}: SectionHeaderProps) {
  return (
    <div className="hp-section-head" data-hp-reveal>
      <div>
        <span className="hp-eyebrow">{eyebrow}</span>
        <h2 id={headingId}>{title}</h2>
      </div>
      <Link to={linkTo} className="hp-link-more">
        {linkLabel}
        <ArrowRightIcon />
      </Link>
    </div>
  );
}
