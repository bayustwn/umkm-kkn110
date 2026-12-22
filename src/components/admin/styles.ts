export const ADMIN_PAGE_CLASS = 'max-md:pt-12';

export const ADMIN_TITLE_CLASS =
  'text-[26px] leading-tight font-extrabold tracking-[-0.02em] text-site-navy md:text-3xl';

export const ADMIN_SUBTITLE_CLASS = 'mt-1.5 text-sm leading-relaxed text-site-slate';

export const ADMIN_CARD_BASE_CLASS =
  'rounded-2xl border border-site-line bg-white shadow-[0_18px_40px_-34px_--alpha(var(--color-site-navy)/40%)]';

export const ADMIN_CARD_CLASS = `${ADMIN_CARD_BASE_CLASS} p-5`;

export const ADMIN_LABEL_CLASS = 'mb-2 block text-sm font-semibold text-site-ink';

const ADMIN_FIELD_BASE_CLASS =
  'rounded-xl border border-site-line-strong bg-site-surface-soft px-4 py-2.5 text-sm leading-[1.5] text-site-navy transition-[border-color,background-color,box-shadow] duration-200 outline-none placeholder:text-site-muted-light hover:border-site-line-hover focus:border-site-blue-500 focus:bg-white focus:ring-4 focus:ring-site-blue-500/15 disabled:cursor-not-allowed disabled:opacity-60';

export const ADMIN_INPUT_CLASS = `w-full ${ADMIN_FIELD_BASE_CLASS}`;

export const ADMIN_TEXTAREA_CLASS = `${ADMIN_INPUT_CLASS} min-h-[120px] resize-y`;

export const ADMIN_SELECT_CLASS = `${ADMIN_INPUT_CLASS} cursor-pointer`;

export const ADMIN_SELECT_INLINE_CLASS = `${ADMIN_FIELD_BASE_CLASS} cursor-pointer`;

export const ADMIN_HINT_CLASS = 'mt-2 text-xs leading-relaxed text-site-slate';

export const ADMIN_BTN_BASE_CLASS =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border px-4 text-sm leading-none font-bold whitespace-nowrap transition-[background-color,border-color,color,filter] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-blue-500 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0';

export const ADMIN_BTN_PRIMARY_CLASS = `${ADMIN_BTN_BASE_CLASS} border-transparent bg-site-blue-500 text-white enabled:hover:brightness-[0.92]`;

export const ADMIN_BTN_SECONDARY_CLASS = `${ADMIN_BTN_BASE_CLASS} border-site-line-strong bg-white text-site-ink hover:border-site-line-hover hover:bg-site-blue-25`;

export const ADMIN_BTN_DANGER_CLASS = `${ADMIN_BTN_BASE_CLASS} border-transparent bg-site-red-strong text-white enabled:hover:brightness-[0.92]`;

export const ADMIN_BTN_GHOST_CLASS = `${ADMIN_BTN_BASE_CLASS} border-transparent bg-transparent text-site-blue-600 hover:bg-site-blue-50`;

export const ADMIN_ICON_BTN_CLASS =
  'inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent bg-site-blue-500 text-white transition-[filter,background-color] duration-200 hover:brightness-[0.92] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-blue-500 [&_svg]:h-5 [&_svg]:w-5';

export const ADMIN_BADGE_BASE_CLASS =
  'inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-xs leading-none font-bold whitespace-nowrap';

export const ADMIN_BADGE_ACTIVE_CLASS = `${ADMIN_BADGE_BASE_CLASS} bg-site-green-soft text-site-green-ink`;

export const ADMIN_BADGE_PENDING_CLASS = `${ADMIN_BADGE_BASE_CLASS} bg-site-warning-soft text-site-warning-ink`;

export const ADMIN_BADGE_BLUE_CLASS = `${ADMIN_BADGE_BASE_CLASS} bg-site-blue-100 text-site-blue-700`;

export const ADMIN_SKELETON_CLASS = 'animate-pulse rounded-lg bg-site-skeleton';
