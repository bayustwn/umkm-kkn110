import { launch, assert, section, sleep } from './cdp.mjs';

const setInputExpr = (selector, value) => `(() => {
  const input = document.querySelector(${JSON.stringify(selector)});
  if (!input) return false;
  const proto = input instanceof HTMLInputElement ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  setter.call(input, ${JSON.stringify(value)});
  input.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
})()`;

const clickTextExpr = (selector, text) => `(() => {
  const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find(e => e.textContent.replace(/\\s+/g, ' ').trim().includes(${JSON.stringify(text)}));
  if (!el) return false;
  el.click();
  return true;
})()`;

async function scrollThrough(page) {
  await page.evaluate(`new Promise((resolve) => {
    let y = 0;
    const step = () => {
      y += Math.round(window.innerHeight * 0.7);
      window.scrollTo(0, y);
      if (y < document.documentElement.scrollHeight) setTimeout(step, 70);
      else setTimeout(resolve, 250);
    };
    step();
  })`);
  await sleep(900);
  await page.evaluate(`window.scrollTo(0, 0)`);
  await sleep(200);
}

async function main() {
  section('Desktop public pages smoke');
  const page = await launch({ width: 1440, height: 1000 });
  try {
    // Home
    await page.navigate('/');
    await page.waitFor(`document.querySelector('h1')?.textContent.includes('Temukan UMKM')`, { label: 'home loaded' });
    await page.waitFor(`document.querySelectorAll('a[href^="/berita/"]').length >= 3 && document.querySelectorAll('a[href^="/umkm/"]').length >= 4`, { label: 'home content' });
    await scrollThrough(page);
    let info = await page.evaluate(`(() => {
      const unrevealed = [...document.querySelectorAll('[data-reveal]')].filter(e => !e.classList.contains('is-revealed')).length;
      const hidden = [...document.querySelectorAll('[data-reveal]')].filter(e => { const c = getComputedStyle(e); return c.opacity === '0'; }).length;
      return { revealCount: document.querySelectorAll('[data-reveal]').length, unrevealed, hidden, news: document.querySelectorAll('a[href^="/berita/"]').length, umkm: document.querySelectorAll('a[href^="/umkm/"]').length, overflow: document.documentElement.scrollWidth - window.innerWidth, footer: !!document.querySelector('footer') };
    })()`);
    console.log('  home:', JSON.stringify(info));
    assert(info.unrevealed === 0 && info.hidden === 0, 'semua elemen reveal di home tampil setelah scroll');
    assert(info.umkm >= 4 && info.news >= 3 && info.footer, 'konten home lengkap (berita, umkm, footer)');
    assert(info.overflow <= 1, 'tidak ada overflow horizontal di home desktop');

    // News list
    await page.navigate('/berita');
    await page.waitFor(`document.querySelectorAll('a[href^="/berita/"]').length >= 2`, { label: 'news loaded' });
    await sleep(500);
    const newsCount = await page.evaluate(`document.querySelectorAll('main a[href^="/berita/"]').length`);
    assert(newsCount >= 2, `daftar berita tampil (${newsCount} kartu)`);
    await page.evaluate(clickTextExpr('main button', 'Filter Tanggal'));
    await page.waitFor(`!!document.querySelector('.site-filter-modal-panel')`, { label: 'news filter modal' });
    await sleep(350);
    let applyDisabled = await page.evaluate(`[...document.querySelectorAll('.site-filter-modal-panel button')].find(b => b.textContent.trim() === 'Terapkan')?.disabled`);
    assert(applyDisabled === true, 'tombol Terapkan disabled sebelum tanggal dipilih');
    assert(await page.evaluate(setInputExpr('.site-filter-modal-panel input[aria-label="Tanggal awal"]', '2026-12-01')), 'set tanggal awal');
    assert(await page.evaluate(setInputExpr('.site-filter-modal-panel input[aria-label="Tanggal akhir"]', '2026-12-31')), 'set tanggal akhir');
    await sleep(250);
    const modalTexts = await page.evaluate(`({ start: document.querySelector('#news-start-trigger')?.textContent.trim(), end: document.querySelector('#news-end-trigger')?.textContent.trim(), disabled: [...document.querySelectorAll('.site-filter-modal-panel button')].find(b => b.textContent.trim() === 'Terapkan')?.disabled })`);
    console.log('  news modal:', JSON.stringify(modalTexts));
    assert(modalTexts.start && !modalTexts.start.includes('Pilih tanggal') && !modalTexts.disabled, 'tanggal terisi dan tombol Terapkan aktif');
    assert(await page.evaluate(clickTextExpr('.site-filter-modal-panel button', 'Terapkan')), 'klik Terapkan filter tanggal');
    await page.waitFor(`!document.querySelector('.site-filter-modal-panel')`, { label: 'news modal closed' });
    await sleep(800);
    info = await page.evaluate(`({ heading: document.querySelector('#news-results-heading')?.textContent, chip: document.querySelector('main')?.innerText.includes('Filter tanggal:'), btnText: [...document.querySelectorAll('main button')].find(b => b.textContent.includes('Tanggal'))?.textContent.replace(/\\s+/g,' ').trim(), cards: document.querySelectorAll('main a[href^="/berita/"]').length })`);
    console.log('  news filtered:', JSON.stringify(info));
    assert(info.heading === 'Hasil Filter Tanggal', 'judul hasil filter tanggal tampil');
    assert(info.chip && info.btnText.includes('Ubah Tanggal'), 'chip filter tanggal & label tombol Ubah Tanggal tampil');
    assert(info.cards >= 1, 'ada berita dalam rentang tanggal Desember 2026');
    assert(await page.evaluate(clickTextExpr('main button', 'Reset Filter')), 'klik Reset Filter tanggal');
    await sleep(800);
    info = await page.evaluate(`({ heading: document.querySelector('#news-spotlight-heading')?.textContent, cards: document.querySelectorAll('main a[href^="/berita/"]').length })`);
    assert(info.heading === 'Berita Terkini' && info.cards >= 2, 'reset tanggal mengembalikan tampilan utama berita');

    // Search on news
    assert(await page.evaluate(setInputExpr('main input[aria-label="Cari berita"]', 'umkm')), 'ketik umkm di pencarian berita');
    await sleep(800);
    info = await page.evaluate(`({ heading: document.querySelector('#news-results-heading')?.textContent, count: document.querySelectorAll('main a[href^="/berita/"]').length, text: document.querySelector('main')?.innerText.slice(0, 260) })`);
    assert(info.heading === 'Hasil Pencarian' && info.count >= 1 && info.text.includes('berita ditemukan untuk “umkm”'), 'pencarian berita menampilkan hasil');
    assert(await page.evaluate(`(() => { const b = document.querySelector('main button[aria-label="Hapus pencarian"]'); if (!b) return false; b.click(); return true; })()`), 'reset pencarian berita via tombol X');
    await sleep(800);

    // News detail
    const firstHref = await page.evaluate(`document.querySelector('main a[href^="/berita/"]')?.getAttribute('href')`);
    console.log('  opening news detail:', firstHref);
    await page.navigate(firstHref);
    await page.waitFor(`!!document.querySelector('.article-body')`, { label: 'news detail loaded' });
    await scrollThrough(page);
    info = await page.evaluate(`(() => {
      const body = document.querySelector('.article-body');
      const cs = getComputedStyle(body);
      return { h1: document.querySelector('h1')?.textContent, bodyFont: cs.fontSize, bodyLine: cs.lineHeight, p: body.querySelectorAll('p').length, related: document.querySelectorAll('a[href^="/berita/"]').length, back: [...document.querySelectorAll('a')].some(a => a.getAttribute('href') === '/berita'), overflow: document.documentElement.scrollWidth - window.innerWidth, unrevealed: [...document.querySelectorAll('[data-reveal]')].filter(e => !e.classList.contains('is-revealed')).length };
    })()`);
    console.log('  news detail:', JSON.stringify(info));
    assert(info.h1 && info.p > 0, 'judul & isi berita tampil');
    assert(info.bodyFont === '17px' && info.bodyLine === '31.45px', 'tipografi .article-body diterapkan (17px / 1.85)');
    assert(info.related >= 2 && info.back, 'berita terkait & tautan kembali tampil');
    assert(info.overflow <= 1 && info.unrevealed === 0, 'detail berita tanpa overflow & semua reveal tampil');

    // Register smoke
    await page.navigate('/register');
    await page.waitFor(`!!document.querySelector('form')`, { label: 'register form' });
    await sleep(600);
    info = await page.evaluate(`({ h1: document.querySelector('h1')?.textContent, inputs: document.querySelectorAll('form input').length, overflow: document.documentElement.scrollWidth - window.innerWidth, nav: !!document.querySelector('header'), footer: !!document.querySelector('footer') })`);
    assert(info.inputs >= 3 && info.nav && info.footer, 'halaman register tampil dengan form, navbar, footer');
    assert(info.overflow <= 1, 'tidak ada overflow horizontal di register');

    // 404
    await page.navigate('/halaman-tidak-ada');
    await page.waitFor(`document.body.innerText.includes('404')`, { label: '404 page' });
    info = await page.evaluate(`({ text: document.body.innerText.replace(/\\s+/g,' ').slice(0, 200), homeLink: [...document.querySelectorAll('a')].some(a => a.getAttribute('href') === '/'), overflow: document.documentElement.scrollWidth - window.innerWidth })`);
    assert(info.homeLink && info.overflow <= 1, 'halaman 404 tampil dengan link beranda tanpa overflow');

    console.log('desktop consoleErrors:', page.consoleErrors, 'pageErrors:', page.pageErrors);
  } finally {
    await page.close();
  }

  section('Mobile 390: navbar menu & public pages overflow');
  const mobile = await launch({ width: 390, height: 844, mobile: true });
  try {
    await mobile.navigate('/');
    await mobile.waitFor(`document.querySelector('h1')?.textContent.includes('Temukan UMKM')`, { label: 'mobile home' });
    await sleep(600);
    let m = await mobile.evaluate(`({ overflow: document.documentElement.scrollWidth - window.innerWidth, menuVisible: getComputedStyle(document.querySelector('#site-mobile-menu')).visibility })`);
    assert(m.overflow <= 1, 'tidak ada overflow horizontal di home mobile');
    assert(m.menuVisible === 'hidden', 'menu mobile awalnya tersembunyi');

    assert(await mobile.evaluate(`(() => { const b = document.querySelector('button[aria-label="Buka menu"]'); if (!b) return false; b.click(); return true; })()`), 'buka menu mobile');
    await sleep(450);
    m = await mobile.evaluate(`(() => { const menu = document.querySelector('#site-mobile-menu'); const cs = getComputedStyle(menu); return { visibility: cs.visibility, opacity: cs.opacity, bodyOverflow: document.body.style.overflow, expanded: document.querySelector('button[aria-label="Buka menu"]')?.getAttribute('aria-expanded'), linkCount: menu.querySelectorAll('a').length }; })()`);
    console.log('  mobile menu open:', JSON.stringify(m));
    assert(m.visibility === 'visible' && m.opacity === '1' && m.bodyOverflow === 'hidden' && m.expanded === 'true', 'menu mobile terbuka & scroll terkunci');
    assert(m.linkCount === 4, 'menu mobile berisi 4 tautan');
    await mobile.screenshot('/tmp/opencode/e2e-shots/mobile-menu.png');

    // Escape closes
    await mobile.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await sleep(400);
    m = await mobile.evaluate(`({ visibility: getComputedStyle(document.querySelector('#site-mobile-menu')).visibility, bodyOverflow: document.body.style.overflow })`);
    assert(m.visibility === 'hidden' && m.bodyOverflow !== 'hidden', 'Escape menutup menu mobile');

    // Open and click Berita
    await mobile.evaluate(`document.querySelector('button[aria-label="Buka menu"]').click()`);
    await sleep(400);
    assert(await mobile.evaluate(`(() => { const link = [...document.querySelectorAll('#site-mobile-menu a')].find(a => a.textContent.trim() === 'Berita'); if (!link) return false; link.click(); return true; })()`), 'klik Berita di menu mobile');
    await sleep(900);
    m = await mobile.evaluate(`({ path: location.pathname, h1: document.querySelector('h1')?.textContent, menuVisibility: getComputedStyle(document.querySelector('#site-mobile-menu')).visibility, overflow: document.documentElement.scrollWidth - window.innerWidth })`);
    assert(m.path === '/berita' && m.menuVisibility === 'hidden' && m.overflow <= 1, 'navigasi dari menu mobile ke /berita berhasil dan menu tertutup');

    // Mobile news detail & register overflow
    await mobile.waitFor(`document.querySelectorAll('a[href^="/berita/"]').length > 0`, { label: 'mobile news list' });
    const href = await mobile.evaluate(`document.querySelector('a[href^="/berita/"]')?.getAttribute('href')`);
    await mobile.navigate(href);
    await mobile.waitFor(`!!document.querySelector('.article-body')`, { label: 'mobile news detail' });
    await scrollThrough(mobile);
    m = await mobile.evaluate(`({ overflow: document.documentElement.scrollWidth - window.innerWidth, font: getComputedStyle(document.querySelector('.article-body')).fontSize, unrevealed: [...document.querySelectorAll('[data-reveal]')].filter(e => !e.classList.contains('is-revealed')).length })`);
    assert(m.overflow <= 1 && m.font === '15.5px' && m.unrevealed === 0, 'detail berita mobile rapi (15.5px, tanpa overflow, reveal tampil)');

    await mobile.navigate('/register');
    await mobile.waitFor(`!!document.querySelector('form')`, { label: 'mobile register' });
    await sleep(600);
    m = await mobile.evaluate(`({ overflow: document.documentElement.scrollWidth - window.innerWidth, h1: document.querySelector('h1')?.textContent })`);
    assert(m.overflow <= 1, 'register mobile tanpa overflow horizontal');

    await mobile.navigate('/');
    await mobile.waitFor(`document.querySelector('h1')?.textContent.includes('Temukan UMKM')`, { label: 'mobile home 2' });
    await scrollThrough(mobile);
    m = await mobile.evaluate(`({ overflow: document.documentElement.scrollWidth - window.innerWidth, unrevealed: [...document.querySelectorAll('[data-reveal]')].filter(e => !e.classList.contains('is-revealed')).length })`);
    assert(m.overflow <= 1 && m.unrevealed === 0, 'home mobile setelah scroll: reveal tampil & tanpa overflow');

    console.log('mobile consoleErrors:', mobile.consoleErrors, 'pageErrors:', mobile.pageErrors);
  } finally {
    await mobile.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
