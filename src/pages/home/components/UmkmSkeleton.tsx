export default function UmkmSkeleton() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="hp-umkm-skeleton" aria-hidden="true">
          <div className="hp-skeleton hp-skel-thumb" />
          <div className="hp-umkm-skeleton-body">
            <div className="hp-skeleton hp-skel-line hp-skel-title" />
            <div className="hp-skeleton hp-skel-line hp-skel-addr" />
            <div className="hp-skeleton hp-skel-line hp-skel-tags" />
            <div className="hp-umkm-skel-foot">
              <div>
                <div className="hp-skeleton hp-skel-price-lbl" />
                <div className="hp-skeleton hp-skel-price" />
              </div>
              <div className="hp-skeleton hp-skel-circle" />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
