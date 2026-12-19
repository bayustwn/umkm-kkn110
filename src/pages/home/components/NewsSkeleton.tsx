export default function NewsSkeleton() {
  return (
    <div className="hp-news-grid" aria-hidden="true">
      <div className="hp-skeleton hp-skel-featured" />
      <div className="hp-side-news">
        {[0, 1].map((item) => (
          <div key={item} className="hp-skeleton hp-skel-news-item" />
        ))}
      </div>
    </div>
  );
}
