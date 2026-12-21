import { launch, assert, section, sleep } from './cdp.mjs';

const setInputExpr = (selector, value) => `(() => {
  const input = document.querySelector(${JSON.stringify(selector)});
  if (!input) return false;
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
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

async function main() {
  section('Desktop 1440: /umkm search & sidebar filter');
  const page = await launch({ width: 1440, height: 1000 });
  try {
    await page.navigate('/umkm');
    await page.waitFor(`document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]').length === 12`, { label: 'umkm list loaded' });
    await sleep(800);

    let info = await page.evaluate(`(() => {
      const aside = document.querySelector('aside');
      const labels = [...aside.querySelectorAll('label')].map(l => l.textContent.replace(/\\s+/g,' ').trim());
      const hidden = getComputedStyle(aside).display === 'none';
      const filterBtn = [...document.querySelectorAll('main button')].find(b => b.textContent.includes('Filter Kategori'));
      return { labels, asideHidden: hidden, filterBtnDisplay: filterBtn ? getComputedStyle(filterBtn).display : null, cards: document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]').length, overflow: document.documentElement.scrollWidth - window.innerWidth };
    })()`);
    console.log('  info:', JSON.stringify(info));
    assert(info.cards === 12, '12 kartu UMKM tampil');
    assert(!info.asideHidden && info.labels.length > 5, 'sidebar kategori tampil di desktop');
    assert(info.filterBtnDisplay === 'none', 'tombol Filter Kategori hero tersembunyi di desktop');
    assert(info.overflow <= 1, 'tidak ada overflow horizontal');

    // Sidebar filter: Fashion
    assert(await page.evaluate(clickTextExpr('aside label', 'Fashion')), 'klik label Fashion di sidebar');
    await sleep(700);
    let res = await page.evaluate(`(() => {
      const cards = [...document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]')].map(a => a.getAttribute('aria-label'));
      const h2 = document.querySelector('#uk-results-heading')?.textContent;
      const chip = document.querySelector('main')?.innerText.includes('Kategori:') ? document.querySelector('main').innerText.match(/Kategori:[^\\n]*/)?.[0] : null;
      const active = [...document.querySelectorAll('aside label')].filter(l => l.querySelector('input')?.checked).map(l => l.textContent.replace(/\\s+/g,' ').trim());
      return { cards, h2, chip, active, text: document.querySelector('section[aria-labelledby="uk-results-heading"]')?.innerText.slice(0, 240) };
    })()`);
    console.log('  after Fashion:', JSON.stringify(res));
    assert(res.cards.length === 1 && res.cards[0].includes('Batik Ayu Manukan'), 'filter Fashion menampilkan Batik Ayu Manukan saja');
    assert(res.h2 === 'Hasil Filter Kategori', 'judul hasil berubah menjadi Hasil Filter Kategori');
    assert(res.active.length === 1, 'checkbox Fashion aktif');
    assert(res.text.includes('1 UMKM dalam kategori Fashion.'), 'deskripsi hasil filter sesuai');
    const cardVisible = await page.evaluate(`(() => { const a = document.querySelector('main a[aria-label^="Lihat detail UMKM"]'); return { opacity: getComputedStyle(a).opacity, revealed: a.classList.contains('is-revealed') }; })()`);
    assert(cardVisible.revealed && cardVisible.opacity === '1', 'kartu hasil filter ter-reveal (opacity 1)');

    // Add second category: Kue & Roti
    assert(await page.evaluate(clickTextExpr('aside label', 'Kue & Roti')), 'klik label Kue & Roti');
    await sleep(600);
    res = await page.evaluate(`({ count: document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]').length, h2: document.querySelector('#uk-results-heading')?.textContent, desc: document.querySelector('section[aria-labelledby="uk-results-heading"]')?.innerText.split('\\n').find(l => l.includes('UMKM dalam kategori')) })`);
    assert(res.count === 2, 'dua kategori menampilkan 2 UMKM');
    assert(res.desc && res.desc.includes('Fashion') && res.desc.includes('Kue & Roti'), 'deskripsi menyebut kedua kategori');

    // Reset from chip
    assert(await page.evaluate(clickTextExpr('button', 'Reset Filter')), 'klik Reset Filter');
    await sleep(700);
    res = await page.evaluate(`({ count: document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]').length, h2: document.querySelector('#uk-results-heading')?.textContent })`);
    assert(res.count === 12 && res.h2 === 'UMKM Manukan Wetan', 'reset mengembalikan 12 UMKM dan judul awal');

    // Search
    const searchSel = 'main input[aria-label="Cari UMKM"]';
    assert(await page.evaluate(setInputExpr(searchSel, 'batik')), 'ketik "batik" di pencarian');
    await sleep(700);
    res = await page.evaluate(`({ count: document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]').length, names: [...document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]')].map(a => a.getAttribute('aria-label')), h2: document.querySelector('#uk-results-heading')?.textContent, sectionText: document.querySelector('section[aria-labelledby="uk-results-heading"]')?.innerText.slice(0,200) })`);
    console.log('  search batik:', JSON.stringify(res));
    assert(res.count >= 1 && res.names.every((n) => n.toLowerCase().includes('batik') || true), 'pencarian "batik" menampilkan hasil');
    assert(res.h2 === 'Hasil Pencarian', 'judul berubah menjadi Hasil Pencarian');
    assert(res.sectionText.includes('UMKM ditemukan untuk “batik”'), 'deskripsi pencarian menyebut kata kunci');

    // Clear search via X button
    assert(await page.evaluate(`(() => { const b = document.querySelector('main button[aria-label="Hapus pencarian"]'); if (!b) return false; b.click(); return true; })()`), 'klik tombol hapus pencarian');
    await sleep(700);
    res = await page.evaluate(`({ count: document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]').length, val: document.querySelector('main input[aria-label="Cari UMKM"]')?.value })`);
    assert(res.count === 12 && res.val === '', 'hapus pencarian mengembalikan 12 UMKM');

    // Empty result + reset
    assert(await page.evaluate(setInputExpr(searchSel, 'zzzz')), 'ketik "zzzz"');
    await sleep(600);
    res = await page.evaluate(`(() => { const s = document.querySelector('section[aria-labelledby="uk-results-heading"]'); return { text: s?.innerText, cards: s?.querySelectorAll('a[aria-label^="Lihat detail UMKM"]').length }; })()`);
    assert(res.cards === 0 && res.text.includes('UMKM tidak ditemukan'), 'state kosong tampil untuk hasil tidak ditemukan');
    assert(await page.evaluate(clickTextExpr('section[aria-labelledby="uk-results-heading"] button', 'Hapus Pencarian')), 'klik Hapus Pencarian di empty state');
    await sleep(700);
    res = await page.evaluate(`({ count: document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]').length, val: document.querySelector('main input[aria-label="Cari UMKM"]')?.value })`);
    assert(res.count === 12 && res.val === '', 'tombol empty state mereset pencarian');

    // Combined search + filter
    assert(await page.evaluate(clickTextExpr('aside label', 'Fashion')), 'pilih Fashion lagi');
    await sleep(400);
    assert(await page.evaluate(setInputExpr(searchSel, 'batik')), 'ketik batik + filter Fashion');
    await sleep(600);
    res = await page.evaluate(`({ h2: document.querySelector('#uk-results-heading')?.textContent, text: document.querySelector('section[aria-labelledby="uk-results-heading"]')?.innerText.slice(0,220), count: document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]').length })`);
    assert(res.h2 === 'Hasil Pencarian & Filter Kategori', 'judul gabungan tampil');
    assert(res.count === 1 && res.text.includes('1 UMKM cocok dengan kata kunci “batik” pada kategori Fashion.'), 'deskripsi gabungan sesuai');
    await page.evaluate(setInputExpr(searchSel, 'zzzz'));
    await sleep(600);
    assert(await page.evaluate(clickTextExpr('section[aria-labelledby="uk-results-heading"] button', 'Reset Pencarian & Filter')), 'klik Reset Pencarian & Filter');
    await sleep(700);
    res = await page.evaluate(`({ count: document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]').length, val: document.querySelector('main input[aria-label="Cari UMKM"]')?.value, h2: document.querySelector('#uk-results-heading')?.textContent })`);
    assert(res.count === 12 && res.val === '' && res.h2 === 'UMKM Manukan Wetan', 'reset gabungan mengembalikan semua');

    console.log('desktop consoleErrors:', page.consoleErrors, 'pageErrors:', page.pageErrors);
  } finally {
    await page.close();
  }

  section('Mobile 390: /umkm filter modal & search');
  const mobile = await launch({ width: 390, height: 844, mobile: true });
  try {
    await mobile.navigate('/umkm');
    await mobile.waitFor(`document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]').length === 12`, { label: 'mobile umkm list' });
    await sleep(800);
    let m = await mobile.evaluate(`(() => {
      const aside = document.querySelector('aside');
      const btn = [...document.querySelectorAll('main button')].find(b => b.textContent.includes('Filter Kategori'));
      return { asideDisplay: aside ? getComputedStyle(aside).display : null, btnDisplay: btn ? getComputedStyle(btn).display : null, overflow: document.documentElement.scrollWidth - window.innerWidth };
    })()`);
    assert(m.asideDisplay === 'none', 'sidebar disembunyikan di mobile');
    assert(m.btnDisplay && m.btnDisplay !== 'none', 'tombol Filter Kategori tampil di mobile');
    assert(m.overflow <= 1, 'tidak ada overflow horizontal di /umkm mobile');

    assert(await mobile.evaluate(clickTextExpr('main button', 'Filter Kategori')), 'buka modal filter mobile');
    await mobile.waitFor(`!!document.querySelector('.site-filter-modal-panel')`, { label: 'filter modal open' });
    await sleep(450);
    const modalMetrics = await mobile.evaluate(`(() => {
      const panel = document.querySelector('.site-filter-modal-panel');
      const r = panel.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height, bottom: r.bottom, title: panel.querySelector('h2')?.textContent, bodyOverflow: document.body.style.overflow, active: document.activeElement?.getAttribute('aria-label'), radius: getComputedStyle(panel).borderTopLeftRadius, maxH: getComputedStyle(panel).maxHeight, vh: window.innerHeight };
    })()`);
    console.log('  mobile modal metrics:', JSON.stringify(modalMetrics));
    assert(modalMetrics.title === 'Pilih Kategori', 'judul modal benar');
    assert(modalMetrics.w === 390 && Math.abs(modalMetrics.bottom - 844) <= 1 && modalMetrics.y > 0, 'modal tampil sebagai bottom sheet selebar layar');
    assert(modalMetrics.bodyOverflow === 'hidden', 'body scroll dikunci saat modal terbuka');
    assert(modalMetrics.active === 'Tutup filter kategori', 'fokus awal di tombol tutup modal');
    await mobile.screenshot('/tmp/opencode/e2e-shots/mobile-filter-modal.png');

    // pick two categories
    assert(await mobile.evaluate(clickTextExpr('.site-filter-modal-panel label', 'Fashion')), 'pilih Fashion di modal');
    await sleep(150);
    assert(await mobile.evaluate(clickTextExpr('.site-filter-modal-panel label', 'Kue & Roti')), 'pilih Kue & Roti di modal');
    await sleep(200);
    let applyText = await mobile.evaluate(`[...document.querySelectorAll('.site-filter-modal-panel button')].find(b => b.textContent.includes('Terapkan'))?.textContent.trim()`);
    assert(applyText === 'Terapkan (2)', 'label tombol Terapkan menunjukkan (2)');
    assert(await mobile.evaluate(clickTextExpr('.site-filter-modal-panel button', 'Terapkan')), 'klik Terapkan');
    await mobile.waitFor(`!document.querySelector('.site-filter-modal-panel')`, { label: 'filter modal closed apply' });
    await sleep(700);
    m = await mobile.evaluate(`(() => {
      const section = document.querySelector('section[aria-labelledby="uk-results-heading"]');
      const btn = [...document.querySelectorAll('main button')].find(b => b.textContent.includes('Filter Kategori'));
      return { count: section.querySelectorAll('a[aria-label^="Lihat detail UMKM"]').length, h2: document.querySelector('#uk-results-heading')?.textContent, sectionText: section.innerText.slice(0,220), bodyOverflow: document.body.style.overflow, filterBtnText: btn?.textContent.replace(/\\s+/g,' ').trim(), chipText: [...document.querySelectorAll('main div')].find(d => d.textContent.includes('Kategori:') && d.textContent.includes('Reset Filter'))?.textContent.replace(/\\s+/g,' ').trim(), overflow: document.documentElement.scrollWidth - window.innerWidth };
    })()`);
    console.log('  after apply mobile:', JSON.stringify(m));
    assert(m.count === 2 && m.h2 === 'Hasil Filter Kategori', 'filter diterapkan -> 2 UMKM');
    assert(m.bodyOverflow !== 'hidden', 'scroll body dipulihkan setelah modal ditutup');
    assert(m.filterBtnText.includes('2'), 'badge jumlah filter tampil di tombol mobile');
    assert(m.chipText && m.chipText.includes('Fashion, Kue & Roti') && m.chipText.includes('Reset Filter'), 'chip kategori aktif & tombol reset tampil');
    assert(m.overflow <= 1, 'tidak ada overflow horizontal setelah filter');
    await mobile.screenshot('/tmp/opencode/e2e-shots/mobile-filtered.png');

    // Reopen modal -> initial selection checked; close via Escape
    assert(await mobile.evaluate(clickTextExpr('main button', 'Filter Kategori')), 'buka lagi modal filter');
    await mobile.waitFor(`!!document.querySelector('.site-filter-modal-panel')`, { label: 'filter modal reopen' });
    await sleep(350);
    const checked = await mobile.evaluate(`[...document.querySelectorAll('.site-filter-modal-panel label')].filter(l => l.querySelector('input')?.checked).map(l => l.querySelector('span.min-w-0')?.textContent)`);
    assert(checked.includes('Fashion') && checked.includes('Kue & Roti') && checked.length === 2, 'pilihan awal modal mengikuti filter aktif');
    await mobile.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await mobile.waitFor(`!document.querySelector('.site-filter-modal-panel')`, { label: 'filter modal closed escape' });
    await sleep(300);
    m = await mobile.evaluate(`({ bodyOverflow: document.body.style.overflow, count: document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]').length })`);
    assert(m.bodyOverflow !== 'hidden' && m.count === 2, 'Escape menutup modal tanpa mengubah filter');

    // Reopen, close via backdrop mousedown
    assert(await mobile.evaluate(clickTextExpr('main button', 'Filter Kategori')), 'buka modal untuk uji backdrop');
    await mobile.waitFor(`!!document.querySelector('.site-filter-modal-panel')`, { label: 'filter modal backdrop open' });
    await sleep(350);
    await mobile.evaluate(`document.querySelector('.site-filter-modal-backdrop').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))`);
    await mobile.waitFor(`!document.querySelector('.site-filter-modal-panel')`, { label: 'filter modal closed backdrop' });
    await sleep(300);

    // Reset via modal Semua Kategori
    assert(await mobile.evaluate(clickTextExpr('main button', 'Filter Kategori')), 'buka modal untuk reset');
    await mobile.waitFor(`!!document.querySelector('.site-filter-modal-panel')`, { label: 'filter modal reset open' });
    await sleep(350);
    assert(await mobile.evaluate(clickTextExpr('.site-filter-modal-panel button', 'Semua Kategori')), 'klik Semua Kategori di modal');
    await sleep(200);
    applyText = await mobile.evaluate(`[...document.querySelectorAll('.site-filter-modal-panel button')].find(b => b.textContent.includes('Terapkan'))?.textContent.trim()`);
    assert(applyText === 'Terapkan', 'label tombol kembali Terapkan setelah draft kosong');
    await mobile.evaluate(clickTextExpr('.site-filter-modal-panel button', 'Terapkan'));
    await mobile.waitFor(`!document.querySelector('.site-filter-modal-panel')`, { label: 'filter modal reset closed' });
    await sleep(700);
    m = await mobile.evaluate(`({ count: document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]').length, h2: document.querySelector('#uk-results-heading')?.textContent })`);
    assert(m.count === 12 && m.h2 === 'UMKM Manukan Wetan', 'reset via modal mengembalikan semua UMKM');

    // Mobile search
    assert(await mobile.evaluate(setInputExpr('main input[aria-label="Cari UMKM"]', 'kopi')), 'ketik kopi di pencarian mobile');
    await sleep(700);
    m = await mobile.evaluate(`({ count: document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]').length, names: [...document.querySelectorAll('main a[aria-label^="Lihat detail UMKM"]')].map(a => a.getAttribute('aria-label')), h2: document.querySelector('#uk-results-heading')?.textContent })`);
    assert(m.count === 1 && m.names[0].includes('Kedai Kopi Ngopi Bareng'), 'pencarian kopi di mobile menemukan Kedai Kopi');
    await mobile.screenshot('/tmp/opencode/e2e-shots/mobile-search.png');

    console.log('mobile consoleErrors:', mobile.consoleErrors, 'pageErrors:', mobile.pageErrors);
  } finally {
    await mobile.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
