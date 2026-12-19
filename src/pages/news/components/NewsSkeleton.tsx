export default function NewsSkeleton() {
  return (
    <div className="news-skeleton" aria-hidden="true">
      <div className="news-spotlight-grid">
        {[0, 1].map((item) => (
          <div key={item} className="news-skel news-skel-spotlight" />
        ))}
      </div>

      <div>
        <div className="news-skel news-skel-eyebrow" />
        <div className="news-skel news-skel-title" />

        <div className="news-list-grid news-skeleton-list">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="news-skel-card">
              <div className="news-skel news-skel-media" />
              <div className="news-skel-body">
                <div className="news-skel news-skel-chip" />
                <div className="news-skel news-skel-line-title" />
                <div className="news-skel news-skel-line-short" />
                <div className="news-skel news-skel-line" />
                <div className="news-skel news-skel-line" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
