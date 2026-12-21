import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '@/components/icons';
import {
  SITE_BUTTON_GHOST_LIGHT_CLASS,
  SITE_BUTTON_WHITE_CLASS,
} from '@/components/site/styles';

const CTA_PANEL_CLASS =
  "relative flex items-center justify-between gap-12 overflow-hidden rounded-[34px] bg-[linear-gradient(118deg,var(--color-site-navy-deep)_0%,var(--color-site-navy-mid)_46%,var(--color-site-blue-500)_118%)] px-16 py-14 before:absolute before:-top-[120px] before:-right-[90px] before:h-[360px] before:w-[360px] before:rounded-full before:border-[60px] before:border-white/[0.07] before:content-[''] below-960:flex-col below-960:items-start below-960:gap-7 below-960:px-9 below-960:py-11 below-640:gap-6 below-640:rounded-[28px] below-640:px-6 below-640:py-9 below-640:before:-top-[95px] below-640:before:-right-[100px] below-640:before:h-[260px] below-640:before:w-[260px] below-640:before:border-[42px]";

const CTA_COPY_CLASS = 'relative z-[2] max-w-[600px] below-960:max-w-[620px]';

const CTA_ACTIONS_CLASS =
  'relative z-[2] flex shrink-0 flex-col gap-3 below-960:w-full below-960:flex-row below-960:flex-wrap below-640:flex-col';

export default function CtaSection() {
  const ctaButtonClass =
    'h-[54px] min-w-[236px] px-[26px] focus-visible:outline-white below-960:min-w-0 below-960:flex-[1_1_220px] below-640:h-[50px] below-640:w-full below-640:flex-none below-640:px-5';

  return (
    <section className="pt-[66px] pb-5 below-640:pt-12 below-640:pb-3">
      <div className="mx-auto w-[min(1200px,calc(100%-48px))] below-640:w-[calc(100%-40px)]">
        <div className={CTA_PANEL_CLASS} data-reveal>
          <div className={CTA_COPY_CLASS}>
            <div className="text-xs font-extrabold tracking-[0.16em] text-site-blue-300 uppercase">
              Gratis &amp; Mudah
            </div>
            <h2 className="mt-3.5 text-[40px] leading-[1.16] font-extrabold tracking-[-0.03em] text-white below-640:text-[28px]">
              Punya usaha di Manukan Wetan?
            </h2>
            <p className="mt-3.5 max-w-[520px] text-[15.5px] leading-[1.7] text-white/78 below-640:text-[14.5px]">
              Tampilkan usaha Anda di website UMKM Manukan Wetan dan jangkau lebih banyak pembeli
              di sekitar lingkungan Anda.
            </p>
          </div>
          <div className={CTA_ACTIONS_CLASS}>
            <Link to="/register" className={`${SITE_BUTTON_WHITE_CLASS} ${ctaButtonClass}`}>
              Registrasi UMKM
              <ArrowRightIcon />
            </Link>
            <Link to="/register" className={`${SITE_BUTTON_GHOST_LIGHT_CLASS} ${ctaButtonClass}`}>
              Pelajari cara daftar
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
