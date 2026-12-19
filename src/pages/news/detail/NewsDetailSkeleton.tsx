export default function NewsDetailSkeleton() {
  return (
    <main className="newsd-main newsd-skeleton" aria-hidden="true">
      <section className="newsd-hero">
        <div className="site-container newsd-hero-inner">
          <div className="news-skel newsd-skel-back" />

          <div className="newsd-hero-grid">
            <div>
              <div className="news-skel newsd-skel-chip" />
              <div className="news-skel newsd-skel-title" />
              <div className="news-skel newsd-skel-title newsd-skel-title-short" />
              <div className="newsd-skel-meta">
                <div className="news-skel newsd-skel-meta-row" />
                <div className="news-skel newsd-skel-meta-row newsd-skel-meta-row-short" />
              </div>
            </div>

            <div className="news-skel newsd-skel-media" />
          </div>
        </div>
      </section>

      <div className="site-container newsd-content">
        <div className="newsd-layout">
          <div className="newsd-skel-article">
            <div className="news-skel newsd-skel-line" />
            <div className="news-skel newsd-skel-line" />
            <div className="news-skel newsd-skel-line newsd-skel-line-short" />
            <div className="news-skel newsd-skel-line" />
            <div className="news-skel newsd-skel-line newsd-skel-line-short" />

            <div className="newsd-skel-foot">
              <div className="news-skel newsd-skel-foot-link" />
            </div>
          </div>

          <div className="newsd-skel-side">
            <div className="news-skel newsd-skel-eyebrow" />
            <div className="news-skel newsd-skel-side-title" />

            <div className="newsd-skel-related-list">
              {[0, 1, 2].map((item) => (
                <div key={item} className="newsd-skel-related">
                  <div className="news-skel newsd-skel-related-media" />
                  <div className="newsd-skel-related-body">
                    <div className="news-skel newsd-skel-related-date" />
                    <div className="news-skel newsd-skel-related-title" />
                    <div className="news-skel newsd-skel-related-title newsd-skel-related-title-short" />
                  </div>
                </div>
              ))}
            </div>

            <div className="news-skel newsd-skel-all" />
          </div>
        </div>
      </div>
    </main>
  );
}
