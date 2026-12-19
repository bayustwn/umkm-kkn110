import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '@/components/icons';

export default function CtaSection() {
  return (
    <section className="hp-cta-wrap">
      <div className="hp-container">
        <div className="hp-cta" data-hp-reveal>
          <div className="hp-copy">
            <div className="hp-kicker">Gratis &amp; Mudah</div>
            <h2>Punya usaha di Manukan Wetan?</h2>
            <p>
              Tampilkan usaha Anda di website UMKM Manukan Wetan dan jangkau lebih banyak pembeli
              di sekitar lingkungan Anda.
            </p>
          </div>
          <div className="hp-actions">
            <Link to="/register" className="hp-btn hp-btn-white">
              Registrasi UMKM
              <ArrowRightIcon />
            </Link>
            <Link to="/register" className="hp-btn hp-btn-ghost-light">
              Pelajari cara daftar
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
