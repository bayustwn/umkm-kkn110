export const SITE_CONTAINER_CLASS =
  'mx-auto w-[min(1200px,calc(100%-48px))] below-640:w-[calc(100%-40px)]';

export const SITE_EYEBROW_CLASS =
  "inline-flex items-center gap-2 text-[11.5px] leading-[1.4] font-extrabold tracking-[0.16em] text-site-blue-500 uppercase before:block before:h-0.5 before:w-[18px] before:shrink-0 before:rounded-sm before:bg-site-blue-400 before:content-['']";

export const SITE_FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-site-blue-500';

export const SITE_MARK_CLASS =
  'bg-[linear-gradient(180deg,transparent_70%,--alpha(var(--color-site-gold)/38%)_70%,--alpha(var(--color-site-gold)/38%)_92%,transparent_92%)] px-0.5 text-site-blue-500';

export const SITE_CHIP_SOFT_CLASS =
  'inline-flex w-fit items-center gap-1.5 rounded-full bg-site-blue-100 px-[11px] py-1.5 text-[10.5px] leading-[1.2] font-extrabold tracking-[0.05em] text-site-blue-600 uppercase';

export const SITE_CHIP_WHITE_CLASS =
  "inline-flex items-center gap-1.5 rounded-full bg-white/[0.94] px-3 py-[7px] text-[11px] leading-[1.2] font-extrabold tracking-[0.05em] text-site-blue-700 uppercase";

const SITE_BUTTON_VISUAL_BASE_CLASS =
  'cursor-pointer items-center justify-center gap-2.5 rounded-full border-0 text-[15px] leading-none font-bold whitespace-nowrap transition-[background-color,border-color,color,filter,transform] duration-200 [&_svg]:h-[18px] [&_svg]:w-[18px] [&_svg]:shrink-0 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0';

export const SITE_BUTTON_BASE_CLASS = `inline-flex ${SITE_BUTTON_VISUAL_BASE_CLASS}`;

export const SITE_BUTTON_PRIMARY_BASE_CLASS = `${SITE_BUTTON_VISUAL_BASE_CLASS} bg-site-blue-500 text-white hover:brightness-[0.92]`;
export const SITE_BUTTON_PRIMARY_CLASS = `inline-flex ${SITE_BUTTON_PRIMARY_BASE_CLASS}`;
export const SITE_BUTTON_SUCCESS_CLASS = `${SITE_BUTTON_BASE_CLASS} bg-site-green text-white hover:brightness-[0.93]`;
export const SITE_BUTTON_OUTLINE_CLASS = `${SITE_BUTTON_BASE_CLASS} border-[1.5px] border-site-line-strong bg-white text-site-blue-600 hover:border-site-line-hover hover:bg-site-blue-25`;
export const SITE_BUTTON_WHITE_CLASS = `${SITE_BUTTON_BASE_CLASS} bg-white text-site-blue-700 hover:bg-site-blue-50`;
export const SITE_BUTTON_GHOST_LIGHT_CLASS = `${SITE_BUTTON_BASE_CLASS} border-[1.5px] border-white/[0.32] bg-white/[0.07] text-white hover:bg-white/[0.14]`;

export const SITE_ICON_BUTTON_CLASS =
  'inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-site-line bg-white text-site-slate transition-[border-color,background-color,color] duration-200 hover:border-site-blue-400 hover:bg-site-blue-50 hover:text-site-blue-600 [&_svg]:h-[18px] [&_svg]:w-[18px]';

export const MODAL_ACTION_BASE_CLASS =
  'inline-flex h-[46px] cursor-pointer items-center justify-center rounded-full px-[22px] text-sm font-bold transition-[background-color,border-color,color,filter] duration-200 below-640:flex-1 below-640:px-4';
export const MODAL_CANCEL_BUTTON_CLASS = `${MODAL_ACTION_BASE_CLASS} border-[1.5px] border-site-line-strong bg-white text-site-blue-600 hover:border-site-line-hover hover:bg-site-blue-25`;
export const MODAL_APPLY_BUTTON_CLASS = `${MODAL_ACTION_BASE_CLASS} border-0 bg-site-blue-500 text-white enabled:hover:brightness-[0.92] disabled:cursor-not-allowed disabled:opacity-[0.48]`;

export const STATE_ACTION_BASE_CLASS =
  'mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-full border-0 px-[22px] text-[13.5px] font-bold text-white transition-[filter,transform] duration-200 hover:brightness-[0.92] [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0';
export const STATE_ACTION_CLASS = `${STATE_ACTION_BASE_CLASS} bg-site-blue-500`;
export const STATE_ACTION_WA_CLASS = `${STATE_ACTION_BASE_CLASS} bg-site-green`;
