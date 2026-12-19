export default function UmkmSkeleton() {
  return (
    <div className="uk-skeleton" aria-hidden="true">
      <div className="uk-skel uk-skel-eyebrow" />
      <div className="uk-skel uk-skel-title" />

      <div className="uk-grid">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="uk-skel-card">
            <div className="uk-skel uk-skel-media" />
            <div className="uk-skel-body">
              <div className="uk-skel uk-skel-name" />
              <div className="uk-skel uk-skel-line uk-skel-addr" />
              <div className="uk-skel uk-skel-line" />
              <div className="uk-skel uk-skel-line uk-skel-short" />
              <div className="uk-skel-foot">
                <div>
                  <div className="uk-skel uk-skel-lbl" />
                  <div className="uk-skel uk-skel-price" />
                </div>
                <div className="uk-skel uk-skel-circle" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function UmkmSidebarSkeleton() {
  return (
    <div className="uk-filter-card" aria-hidden="true">
      <div className="uk-skel uk-skel-eyebrow" />
      <div className="uk-skel uk-skel-filter-title" />
      <div className="uk-skel-filter-rows">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="uk-skel uk-skel-row" />
        ))}
      </div>
    </div>
  );
}
