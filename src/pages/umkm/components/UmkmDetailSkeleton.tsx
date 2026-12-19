export default function UmkmDetailSkeleton() {
  return (
    <main className="ukd-main ukd-skeleton" aria-hidden="true">
      <section className="ukd-hero">
        <div className="site-container ukd-hero-inner">
          <div className="uk-skel ukd-skel-back" />

          <div className="ukd-hero-grid">
            <div>
              <div className="uk-skel ukd-skel-chip" />
              <div className="uk-skel ukd-skel-heading" />
              <div className="uk-skel ukd-skel-line" />
              <div className="uk-skel ukd-skel-line ukd-skel-line-short" />

              <div className="ukd-skel-meta">
                <div className="uk-skel ukd-skel-meta-row" />
                <div className="uk-skel ukd-skel-meta-row" />
                <div className="uk-skel ukd-skel-meta-row" />
              </div>

              <div className="uk-skel ukd-skel-btn" />
            </div>

            <div className="uk-skel ukd-skel-media" />
          </div>
        </div>
      </section>

      <div className="site-container ukd-content">
        <div className="uk-skel uk-skel-eyebrow" />
        <div className="uk-skel uk-skel-title" />

        <div className="ukd-product-grid">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="ukd-skel-product">
              <div className="uk-skel ukd-skel-product-media" />
              <div className="ukd-skel-product-body">
                <div className="uk-skel ukd-skel-product-name" />
                <div className="uk-skel ukd-skel-line" />
                <div className="uk-skel ukd-skel-product-foot">
                  <div className="uk-skel ukd-skel-product-price" />
                  <div className="uk-skel ukd-skel-product-buy" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
