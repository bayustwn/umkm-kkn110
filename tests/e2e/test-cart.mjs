import { launch, assert, section, sleep } from './cdp.mjs';

const readCart = (raw) => {
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : parsed.items;
};



const stateExpr = `(() => {
  const bar = document.querySelector('.site-cart-layer:not([role="dialog"])');
  const drawer = document.querySelector('.site-cart-layer[role="dialog"]');
  return {
    mainCartButton: !!document.querySelector('main button[aria-label^="Buka keranjang"]'),
    bar: bar ? { text: bar.textContent.replace(/\\s+/g, ' ').trim(), rect: (() => { const r = bar.firstElementChild.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, bottom: r.bottom }; })() } : null,
    drawer: drawer ? { text: drawer.textContent.replace(/\\s+/g, ' ').trim(), title: drawer.querySelector('h2')?.textContent } : null,
    storage: Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('umkm-cart:')).sort().map(k => [k, localStorage.getItem(k)])),
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    bodyOverflow: document.body.style.overflow,
  };
})()`;

const panelTransformExpr = `(() => {
  const layer = document.querySelector('.site-cart-layer[role="dialog"]');
  const panel = layer?.querySelector('aside');
  if (!panel) return null;
  const cs = getComputedStyle(panel);
  const rect = panel.getBoundingClientRect();
  const transform = cs.transform;
  let x = 0;
  let y = 0;
  if (transform && transform !== 'none') {
    const matrix = new DOMMatrixReadOnly(transform);
    x = Math.round(matrix.m41);
    y = Math.round(matrix.m42);
  }
  return {
    dataOpen: panel.dataset.open,
    transitionProperty: cs.transitionProperty,
    duration: cs.transitionDuration,
    timing: cs.transitionTimingFunction,
    x,
    y,
    rectX: Math.round(rect.x),
    rectY: Math.round(rect.y),
    scrollLeft: layer.scrollLeft,
  };
})()`;

const clickExpr = (selector) => `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.click(); return true; })()`;

const cardExpr = (name) => `(() => {
  const card = [...document.querySelectorAll('main article')].find(a => a.querySelector('h3')?.textContent === ${JSON.stringify(name)});
  if (!card) return null;
  const cardRect = card.getBoundingClientRect();
  const buttons = [...card.querySelectorAll('button')];
  return {
    qty: card.querySelector('[aria-live]')?.textContent.trim(),
    decDisabled: buttons.find(b => (b.getAttribute('aria-label') || '').startsWith('Kurangi'))?.disabled,
    incDisabled: buttons.find(b => (b.getAttribute('aria-label') || '').startsWith('Tambah'))?.disabled,
    text: card.innerText.replace(/\\s+/g, ' ').trim(),
    buttons: buttons.map(b => { const r = b.getBoundingClientRect(); return { left: r.left, right: r.right, width: r.width, height: r.height, label: b.getAttribute('aria-label'), disabled: b.disabled, inside: r.left >= cardRect.left - 0.5 && r.right <= cardRect.right + 0.5 }; }),
  };
})()`;

async function addProduct(page, name) {
  const ok = await page.evaluate(clickExpr(`main article button[aria-label="Tambah jumlah ${name}"]`));
  assert(ok, `klik tombol tambah jumlah untuk ${name}`);
  await sleep(350);
}

async function decrementProduct(page, name) {
  const ok = await page.evaluate(clickExpr(`main article button[aria-label="Kurangi jumlah ${name}"]`));
  assert(ok, `klik tombol kurangi jumlah untuk ${name}`);
  await sleep(350);
}

async function waitDetail(page, umkmId) {
  await page.waitFor(`document.querySelectorAll('main article').length > 0`, {
    label: `detail ${umkmId} loaded`,
  });
  await sleep(300);
}

async function main() {
  section('Desktop 1440: cart flow on /umkm/ux0');
  const page = await launch({ width: 1440, height: 1000 });
  try {
    await page.navigate('/umkm/ux0');
    await page.waitFor(`document.querySelectorAll('main article').length > 0`, { label: 'ux0 products' });
    await page.evaluate(`localStorage.clear()`);
    await page.navigate('/umkm/ux0');
    await waitDetail(page, 'ux0');

    let s = await page.evaluate(stateExpr);
    assert(s.mainCartButton === false, 'tombol keranjang redundan di header katalog sudah dihapus');
    assert(!s.bar, 'bar bawah belum tampil saat keranjang kosong');
    assert(Object.keys(s.storage).length === 0, 'localStorage cart masih kosong');
    assert(s.overflow <= 1, 'tidak ada overflow horizontal desktop');

    const productInfo = await page.evaluate(`[...document.querySelectorAll('main article')].slice(0, 3).map(a => ({ name: a.querySelector('h3')?.textContent, price: a.innerText.match(/Rp\\s?[\\d.]+/)?.[0] }))`);
    console.log('  products:', JSON.stringify(productInfo));
    assert(productInfo[0].name === 'Scrunchie Batik', 'produk pertama Scrunchie Batik');
    assert(productInfo[1].name === 'Kemeja Batik Pria', 'produk kedua Kemeja Batik Pria');

    const initialCard = await page.evaluate(cardExpr('Scrunchie Batik'));
    assert(
      initialCard && initialCard.qty === '0' && initialCard.decDisabled === true && initialCard.incDisabled === false,
      'kartu produk menampilkan counter 0 (kurangi disabled, tambah aktif)',
    );
    assert(
      initialCard.buttons.length === 2 && !initialCard.text.includes('Tambah'),
      'tombol + Tambah diganti stepper jumlah di kartu',
    );

    await addProduct(page, 'Scrunchie Batik');
    s = await page.evaluate(stateExpr);
    assert(s.bar && s.bar.text.includes('Rp 10.000') && s.bar.text.includes('1 item'), 'bar menampilkan 1 item dan Rp 10.000');
    const rawStored = JSON.parse(s.storage['umkm-cart:ux0']);
    assert(rawStored.version === 2 && Array.isArray(rawStored.items), 'localStorage memakai payload berversi { version: 2, items }');
    let stored = readCart(s.storage['umkm-cart:ux0']);
    assert(stored.length === 1 && stored[0].productId === 'ux0-p1' && stored[0].quantity === 1, 'localStorage menyimpan ux0-p1 qty 1');
    assert(typeof stored[0].price === 'number' && stored[0].price === 10000, 'harga disimpan sebagai number 10000 (bukan string)');
    assert((await page.evaluate(`document.body.innerText.includes('Scrunchie Batik ditambahkan ke keranjang')`)), 'toast sukses muncul');
    let card = await page.evaluate(cardExpr('Scrunchie Batik'));
    assert(card.qty === '1' && card.decDisabled === false, 'counter kartu Scrunchie menjadi 1');

    await addProduct(page, 'Kemeja Batik Pria');
    s = await page.evaluate(stateExpr);
    assert(s.bar && s.bar.text.includes('Rp 29.000') && s.bar.text.includes('2 item'), 'bar total Rp 29.000 / 2 item');
    card = await page.evaluate(cardExpr('Scrunchie Batik'));
    const kemejaCard = await page.evaluate(cardExpr('Kemeja Batik Pria'));
    assert(card.qty === '1' && kemejaCard.qty === '1', 'counter kedua kartu menunjukkan 1');

    await addProduct(page, 'Scrunchie Batik');
    s = await page.evaluate(stateExpr);
    assert(s.bar && s.bar.text.includes('Rp 39.000') && s.bar.text.includes('3 item'), 'tambah produk sama -> total Rp 39.000 / 3 item');
    stored = readCart(s.storage['umkm-cart:ux0']);
    assert(stored.find((i) => i.productId === 'ux0-p1').quantity === 2, 'qty Scrunchie Batik menjadi 2');
    assert(stored.find((i) => i.productId === 'ux0-p10').quantity === 1, 'qty Kemeja Batik Pria tetap 1');
    card = await page.evaluate(cardExpr('Scrunchie Batik'));
    assert(card.qty === '2', 'counter kartu Scrunchie menjadi 2');
    assert(await page.evaluate(`document.body.innerText.includes('Jumlah Scrunchie Batik jadi 2')`), 'toast kuantitas diperbarui muncul');

    await decrementProduct(page, 'Scrunchie Batik');
    s = await page.evaluate(stateExpr);
    assert(s.bar && s.bar.text.includes('Rp 29.000') && s.bar.text.includes('2 item'), 'kurangi dari kartu -> total Rp 29.000 / 2 item');
    stored = readCart(s.storage['umkm-cart:ux0']);
    assert(stored.find((i) => i.productId === 'ux0-p1').quantity === 1, 'qty Scrunchie Batik turun menjadi 1');
    card = await page.evaluate(cardExpr('Scrunchie Batik'));
    assert(card.qty === '1', 'counter kartu Scrunchie turun menjadi 1');

    await addProduct(page, 'Scrunchie Batik');
    s = await page.evaluate(stateExpr);
    assert(s.bar && s.bar.text.includes('Rp 39.000') && s.bar.text.includes('3 item'), 'tambah lagi dari kartu -> total Rp 39.000 / 3 item');

    // Open drawer from bottom bar
    assert(await page.evaluate(clickExpr('.site-cart-layer:not([role="dialog"]) button[aria-label^="Buka keranjang"]')), 'klik tombol keranjang di bar');
    await page.waitFor(`!!document.querySelector('.site-cart-layer[role="dialog"]')`, { label: 'drawer open' });
    const enterFirst = await page.evaluate(panelTransformExpr);
    assert(
      enterFirst &&
        enterFirst.dataOpen === 'true' &&
        enterFirst.transitionProperty.includes('transform') &&
        enterFirst.duration === '0.3s',
      'drawer desktop memakai transisi slide-in dari kanan',
    );
    assert(
      enterFirst.rectX > 1040 && enterFirst.scrollLeft === 0,
      'panel desktop mulai di luar kanan dan tidak tergeser scroll',
    );
    await sleep(120);
    const enterMid = await page.evaluate(panelTransformExpr);
    assert(
      enterMid && enterMid.rectX < enterFirst.rectX && enterMid.rectX > 992 && enterMid.scrollLeft === 0,
      'panel desktop terlihat bergeser dari kanan ke kiri',
    );
    await sleep(420);
    const enterDone = await page.evaluate(panelTransformExpr);
    assert(
      enterDone && Math.abs(enterDone.rectX - 992) <= 1 && enterDone.y === 0,
      'panel desktop berhenti di posisi akhir',
    );
    s = await page.evaluate(stateExpr);
    assert(s.drawer && s.drawer.title === 'Keranjang', 'drawer terbuka dengan judul Keranjang');
    assert(s.bodyOverflow === 'hidden', 'scroll body dikunci saat drawer terbuka');
    assert(!s.bar, 'bar bawah disembunyikan saat drawer terbuka');
    const drawerDetails = await page.evaluate(`(() => {
      const d = document.querySelector('.site-cart-layer[role="dialog"]');
      const items = [...d.querySelectorAll('ul > li')].map(li => ({ text: li.textContent.replace(/\\s+/g,' ').trim(), qty: li.querySelector('[aria-live]')?.textContent, decDisabled: li.querySelector('button[aria-label^="Kurangi"]')?.disabled }));
      const link = [...d.querySelectorAll('a')].find(a => a.textContent.includes('Beli via WhatsApp'));
      return { items, href: link?.href, focus: document.activeElement?.getAttribute('aria-label'), footer: d.querySelector('footer')?.textContent.replace(/\\s+/g,' ').trim() };
    })()`);
    console.log('  drawer:', JSON.stringify(drawerDetails));
    assert(drawerDetails.items.length === 2, 'drawer menampilkan 2 baris item');
    assert(drawerDetails.items[0].qty === '2' && drawerDetails.items[1].qty === '1', 'kuantitas item di drawer benar');
    assert(drawerDetails.focus === 'Tutup keranjang', 'fokus awal berada di tombol tutup drawer');
    const decoded = decodeURIComponent(drawerDetails.href.split('?text=')[1] || '');
    assert(drawerDetails.href.startsWith('https://wa.me/6281234567901?text='), 'link checkout mengarah ke WhatsApp UMKM yang benar');
    assert(decoded.includes('1. Scrunchie Batik 2x'), 'pesan checkout memuat baris "1. Scrunchie Batik 2x"');
    assert(decoded.includes('2. Kemeja Batik Pria 1x'), 'pesan checkout memuat baris "2. Kemeja Batik Pria 1x"');
    assert(!decoded.includes('—'), 'pesan checkout tidak memakai em dash');
    assert(!decoded.includes('Rp') && !decoded.includes('Total'), 'pesan checkout tidak menyebut harga');
    assert(drawerDetails.footer.includes('Rp 39.000'), 'footer drawer menampilkan total Rp 39.000');

    await page.screenshot('/tmp/opencode/e2e-shots/desktop-drawer.png');

    // Increment second item
    assert(await page.evaluate(clickExpr('.site-cart-layer[role="dialog"] button[aria-label="Tambah jumlah Kemeja Batik Pria"]')), 'klik increment Kemeja Batik Pria');
    await sleep(300);
    s = await page.evaluate(stateExpr);
    assert(s.drawer.text.includes('4 item') && s.drawer.text.includes('Rp 58.000'), 'increment -> 4 item / Rp 58.000');
    stored = readCart(s.storage['umkm-cart:ux0']);
    assert(stored.find((i) => i.productId === 'ux0-p10').quantity === 2, 'localStorage qty Kemeja menjadi 2');

    // Decrement first item
    assert(await page.evaluate(clickExpr('.site-cart-layer[role="dialog"] button[aria-label="Kurangi jumlah Scrunchie Batik"]')), 'klik decrement Scrunchie Batik');
    await sleep(300);
    s = await page.evaluate(stateExpr);
    assert(s.drawer.text.includes('3 item') && s.drawer.text.includes('Rp 48.000'), 'decrement -> 3 item / Rp 48.000');
    stored = readCart(s.storage['umkm-cart:ux0']);
    assert(stored.find((i) => i.productId === 'ux0-p1').quantity === 1, 'localStorage qty Scrunchie menjadi 1');
    assert(await page.evaluate(`document.querySelector('.site-cart-layer[role="dialog"] button[aria-label="Kurangi jumlah Scrunchie Batik"]')?.disabled === true`), 'decrement disabled saat qty 1');

    // Delete second item
    assert(await page.evaluate(clickExpr('.site-cart-layer[role="dialog"] button[aria-label="Hapus Kemeja Batik Pria dari keranjang"]')), 'klik hapus Kemeja Batik Pria');
    await sleep(300);
    s = await page.evaluate(stateExpr);
    assert(s.drawer.text.includes('1 item') && s.drawer.text.includes('Rp 10.000'), 'hapus item -> 1 item / Rp 10.000');
    stored = readCart(s.storage['umkm-cart:ux0']);
    assert(stored.length === 1 && stored[0].productId === 'ux0-p1', 'localStorage hanya tersisa Scrunchie Batik');
    const updatedHref = await page.evaluate(`document.querySelector('.site-cart-layer[role="dialog"] a[href*="wa.me"]')?.href`);
    const updatedMessage = decodeURIComponent(updatedHref);
    assert(updatedMessage.includes('1. Scrunchie Batik 1x') && !updatedMessage.includes('Kemeja') && !updatedMessage.includes('Rp'), 'link checkout ikut diperbarui tanpa harga');

    // Close with Escape
    await page.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await sleep(100);
    const closing = await page.evaluate(panelTransformExpr);
    assert(
      closing &&
        closing.dataOpen === 'false' &&
        closing.transitionProperty.includes('transform') &&
        closing.timing.includes('cubic-bezier(0.4, 0, 1, 1)'),
      'drawer desktop memakai transisi slide-out ke kanan saat ditutup',
    );
    assert(closing.rectX > enterDone.rectX + 1 && closing.scrollLeft === 0, 'panel desktop terlihat bergeser keluar ke kanan');
    assert(
      closing.duration === enterFirst.duration &&
        enterFirst.timing.includes('cubic-bezier(0, 0, 0.6, 1)'),
      'transisi masuk desktop adalah kebalikan transisi keluar dengan durasi sama',
    );
    await page.waitFor(`!document.querySelector('.site-cart-layer[role="dialog"]')`, { label: 'drawer closed' });
    await sleep(350);
    s = await page.evaluate(stateExpr);
    assert(!s.drawer && s.bar && s.bar.text.includes('Rp 10.000'), 'Escape menutup drawer dan bar tampil lagi');
    assert(s.bodyOverflow !== 'hidden', 'scroll body dipulihkan setelah drawer ditutup');

    // Open via bottom bar and verify focus restore
    const barButton = '.site-cart-layer:not([role="dialog"]) button[aria-label^="Buka keranjang"]';
    await page.evaluate(`document.querySelector('${barButton}').focus()`);
    assert(await page.evaluate(clickExpr(barButton)), 'buka drawer lewat tombol keranjang di bar');
    await page.waitFor(`!!document.querySelector('.site-cart-layer[role="dialog"]')`, { label: 'drawer open from bar' });
    await sleep(520);
    await page.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await page.waitFor(`!document.querySelector('.site-cart-layer[role="dialog"]')`, { label: 'drawer closed from bar' });
    await sleep(200);
    const restored = await page.evaluate(`document.activeElement?.getAttribute('aria-label')`);
    assert(restored && restored.startsWith('Buka keranjang'), 'fokus dikembalikan ke tombol keranjang di bar setelah drawer ditutup');

    // Persistence after reload
    await page.navigate('/umkm/ux0');
    await waitDetail(page, 'ux0');
    s = await page.evaluate(stateExpr);
    assert(s.bar && s.bar.text.includes('Rp 10.000') && s.bar.text.includes('1 item'), 'setelah reload bar tetap 1 item / Rp 10.000');

    // Per-UMKM isolation
    await page.navigate('/umkm/u3');
    await waitDetail(page, 'u3');
    s = await page.evaluate(stateExpr);
    assert(!s.mainCartButton && !s.bar, 'UMKM lain (u3) mulai dengan keranjang kosong');
    assert(!s.storage['umkm-cart:u3'] && !!s.storage['umkm-cart:ux0'], 'key localStorage per UMKM terpisah');
    const u3First = await page.evaluate(`document.querySelector('main article h3')?.textContent`);
    assert(u3First === 'Kopi Susu Gula Aren', 'produk pertama u3 Kopi Susu Gula Aren');
    await addProduct(page, 'Kopi Susu Gula Aren');
    s = await page.evaluate(stateExpr);
    assert(s.bar && s.bar.text.includes('Rp 18.000') && s.bar.text.includes('1 item'), 'u3 punya bar sendiri Rp 18.000');
    assert(!!s.storage['umkm-cart:u3'] && readCart(s.storage['umkm-cart:ux0'])[0].productId === 'ux0-p1', 'cart u3 tidak menimpa cart ux0');

    await page.navigate('/umkm/ux0');
    await waitDetail(page, 'ux0');
    s = await page.evaluate(stateExpr);
    assert(s.bar && s.bar.text.includes('Rp 10.000') && s.bar.text.includes('1 item'), 'kembali ke ux0 -> cart ux0 tetap Rp 10.000');
    assert(readCart(s.storage['umkm-cart:u3'])[0].productId === 'u3-p1', 'cart u3 tetap tersimpan terpisah');

    // Cart UI absent on non-UMKM pages
    for (const path of ['/', '/berita', '/umkm']) {
      await page.navigate(path, { wait: 1400 });
      const ui = await page.evaluate(`({ layers: document.querySelectorAll('.site-cart-layer').length, cartBtns: [...document.querySelectorAll('button')].filter(b => (b.getAttribute('aria-label') || '').toLowerCase().includes('keranjang')).length })`);
      assert(ui.layers === 0 && ui.cartBtns === 0, `tidak ada UI cart di ${path}`);
    }

    // Empty cart after deleting last item
    await page.navigate('/umkm/ux0');
    await waitDetail(page, 'ux0');
    await page.evaluate(clickExpr('.site-cart-layer:not([role="dialog"]) button[aria-label^="Buka keranjang"]'));
    await page.waitFor(`!!document.querySelector('.site-cart-layer[role="dialog"]')`, { label: 'drawer open for empty' });
    await sleep(520);
    assert(await page.evaluate(clickExpr('.site-cart-layer[role="dialog"] button[aria-label="Hapus Scrunchie Batik dari keranjang"]')), 'hapus item terakhir');
    await sleep(300);
    s = await page.evaluate(stateExpr);
    assert(s.drawer && s.drawer.text.includes('Keranjang masih kosong'), 'drawer menampilkan empty state setelah item terakhir dihapus');
    assert(!s.storage['umkm-cart:ux0'], 'key localStorage ux0 dihapus saat kosong');
    await page.screenshot('/tmp/opencode/e2e-shots/desktop-drawer-empty.png');
    assert(await page.evaluate(`(() => { const b = [...document.querySelectorAll('.site-cart-layer[role="dialog"] button')].find(b => b.textContent.trim() === 'Lihat Produk'); if (!b) return false; b.click(); return true; })()`), 'klik Lihat Produk di empty state');
    await page.waitFor(`!document.querySelector('.site-cart-layer[role="dialog"]')`, { label: 'empty drawer closed' });
    await sleep(400);
    s = await page.evaluate(stateExpr);
    assert(!s.bar && !s.mainCartButton, 'setelah kosong dan ditutup, bar hilang');
    assert(s.storage['umkm-cart:u3'] && !s.storage['umkm-cart:ux0'], 'cart u3 tidak terpengaruh pengosongan cart ux0');

    // Decrement last item from product card removes it from cart
    await addProduct(page, 'Scrunchie Batik');
    s = await page.evaluate(stateExpr);
    card = await page.evaluate(cardExpr('Scrunchie Batik'));
    assert(card.qty === '1' && s.bar && s.bar.text.includes('Rp 10.000'), 'tambah lagi dari kartu setelah kosong berhasil');
    await decrementProduct(page, 'Scrunchie Batik');
    s = await page.evaluate(stateExpr);
    card = await page.evaluate(cardExpr('Scrunchie Batik'));
    assert(card.qty === '0' && card.decDisabled === true, 'kurangi dari qty 1 mengembalikan counter ke 0');
    assert(!s.bar && !s.mainCartButton && !s.storage['umkm-cart:ux0'], 'qty 0 menghapus item dari keranjang dan menyembunyikan bar');

    // Max quantity enforcement
    await page.evaluate(`localStorage.setItem('umkm-cart:ux0', JSON.stringify([{ productId: 'ux0-p1', name: 'Scrunchie Batik', price: 10000, image: null, quantity: 99 }]))`);
    await page.navigate('/umkm/ux0');
    await waitDetail(page, 'ux0');
    s = await page.evaluate(stateExpr);
    assert(s.bar && s.bar.text.includes('99 item') && s.bar.text.includes('Rp 990.000'), 'seed qty 99 -> bar 99 item dan total Rp 990.000');
    card = await page.evaluate(cardExpr('Scrunchie Batik'));
    assert(card.qty === '99' && card.incDisabled === true, 'tombol tambah kartu disabled di qty 99');
    await page.evaluate(clickExpr('main article button[aria-label="Tambah jumlah Scrunchie Batik"]'));
    s = await page.evaluate(stateExpr);
    assert(readCart(s.storage['umkm-cart:ux0'])[0].quantity === 99, 'qty tidak melebihi 99 saat tambah');
    await page.evaluate(clickExpr('.site-cart-layer:not([role="dialog"]) button[aria-label^="Buka keranjang"]'));
    await page.waitFor(`!!document.querySelector('.site-cart-layer[role="dialog"]')`, { label: 'drawer open max' });
    await sleep(250);
    assert(await page.evaluate(`document.querySelector('.site-cart-layer[role="dialog"] button[aria-label="Tambah jumlah Scrunchie Batik"]')?.disabled === true`), 'tombol increment disabled di qty 99');
    await page.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await page.waitFor(`!document.querySelector('.site-cart-layer[role="dialog"]')`, { label: 'drawer closed max' });

    // Corrupt storage resilience
    await page.evaluate(`localStorage.setItem('umkm-cart:ux0', '{not-json'); localStorage.setItem('umkm-cart:u3', JSON.stringify([{productId:'', name:'x', price:'1000', quantity:1}]))`);
    await page.navigate('/umkm/ux0');
    await waitDetail(page, 'ux0');
    s = await page.evaluate(stateExpr);
    assert(!s.bar && !s.mainCartButton, 'storage rusak tidak membuat halaman error dan cart dianggap kosong');
    assert(!s.storage['umkm-cart:ux0'], 'storage rusak dibersihkan');

    console.log('\nconsoleErrors:', page.consoleErrors);
    console.log('pageErrors:', page.pageErrors);
  } finally {
    await page.close();
  }

  section('Mobile 390: cart flow on /umkm/ux0');
  const mobile = await launch({ width: 390, height: 844, mobile: true });
  try {
    await mobile.navigate('/umkm/ux0');
    await mobile.waitFor(`document.querySelectorAll('main article').length > 0`, { label: 'mobile ux0 products' });
    await mobile.evaluate(`localStorage.clear()`);
    await mobile.navigate('/umkm/ux0');
    await waitDetail(mobile, 'ux0');

    let m = await mobile.evaluate(`(() => {
      const cards = [...document.querySelectorAll('main article')].slice(0, 4).map(a => { const r = a.getBoundingClientRect(); const buttons = [...a.querySelectorAll('button')].map(b => b.getBoundingClientRect()); return { x: r.x, w: r.width, h: r.height, buttonsInCard: buttons.every(br => br.left >= r.left - 0.5 && br.right <= r.right + 0.5), btnW: buttons[0]?.width ?? 0 }; });
      return { cards, overflow: document.documentElement.scrollWidth - window.innerWidth, mainCartButton: !!document.querySelector('main button[aria-label^="Buka keranjang"]') };
    })()`);
    console.log('  mobile cards:', JSON.stringify(m));
    assert(m.mainCartButton === false, 'tombol keranjang redundan di header katalog tidak tampil di mobile');
    assert(m.overflow <= 1, 'tidak ada overflow horizontal di detail mobile');
    assert(m.cards.length >= 2 && m.cards[0].w < 200 && m.cards[1].x > m.cards[0].x, 'grid produk 2 kolom di mobile');
    assert(m.cards.every((c) => c.buttonsInCard), 'tombol stepper tidak keluar dari kartu');

    await addProduct(mobile, 'Scrunchie Batik');
    await addProduct(mobile, 'Kemeja Batik Pria');
    await sleep(300);
    let ms = await mobile.evaluate(stateExpr);
    console.log('  mobile bar:', JSON.stringify(ms.bar));
    assert(ms.bar && ms.bar.text.includes('Rp 29.000') && ms.bar.text.includes('2 item'), 'bar mobile menampilkan total Rp 29.000');
    assert(ms.bar.rect.x >= 0 && ms.bar.rect.x + ms.bar.rect.w <= 390.5, 'bar mobile muat dalam lebar viewport');
    assert(ms.bar.rect.bottom <= 844.5 && ms.bar.rect.bottom > 800, 'bar mobile menempel di bawah viewport');
    assert(ms.overflow <= 1, 'tidak ada overflow horizontal setelah bar muncul');
    await mobile.screenshot('/tmp/opencode/e2e-shots/mobile-bar.png');

    assert(await mobile.evaluate(clickExpr('.site-cart-layer:not([role="dialog"]) button[aria-label^="Buka keranjang"]')), 'buka drawer mobile dari bar');
    await mobile.waitFor(`!!document.querySelector('.site-cart-layer[role="dialog"]')`, { label: 'mobile drawer open' });
    const mobileEnterFirst = await mobile.evaluate(panelTransformExpr);
    assert(
      mobileEnterFirst &&
        mobileEnterFirst.dataOpen === 'true' &&
        mobileEnterFirst.transitionProperty.includes('transform') &&
        mobileEnterFirst.duration === '0.3s',
      'drawer mobile memakai transisi slide-in dari bawah',
    );
    await sleep(120);
    const mobileEnterMid = await mobile.evaluate(panelTransformExpr);
    await sleep(420);
    const mobileEnterDone = await mobile.evaluate(panelTransformExpr);
    assert(mobileEnterDone && mobileEnterDone.x === 0 && mobileEnterDone.y === 0, 'panel mobile berhenti di posisi akhir');
    assert(
      mobileEnterFirst.rectY > mobileEnterDone.rectY + 20 &&
        mobileEnterMid.rectY < mobileEnterFirst.rectY &&
        mobileEnterMid.rectY > mobileEnterDone.rectY &&
        mobileEnterFirst.scrollLeft === 0 &&
        mobileEnterMid.scrollLeft === 0,
      'panel mobile terlihat bergeser vertikal dari bawah ke atas',
    );
    const drawerMetrics = await mobile.evaluate(`(() => {
      const d = document.querySelector('.site-cart-layer[role="dialog"]');
      const panel = d.querySelector('aside');
      const r = panel.getBoundingClientRect();
      const footer = panel.querySelector('footer')?.getBoundingClientRect();
      const buy = [...panel.querySelectorAll('a')].find(a => a.textContent.includes('Beli via WhatsApp'))?.getBoundingClientRect();
      return { panel: { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }, footer: footer ? { y: footer.y, bottom: footer.bottom } : null, buy: buy ? { x: buy.x, y: buy.y, w: buy.width, h: buy.height, bottom: buy.bottom } : null, overflow: document.documentElement.scrollWidth - window.innerWidth };
    })()`);
    console.log('  mobile drawer metrics:', JSON.stringify(drawerMetrics));
    assert(Math.abs(drawerMetrics.panel.w - 390) <= 1, 'drawer mobile selebar layar');
    assert(drawerMetrics.panel.x >= -0.5 && drawerMetrics.panel.right <= 390.5, 'drawer mobile muat dalam viewport');
    assert(Math.abs(drawerMetrics.panel.bottom - 844) <= 1, 'drawer mobile menempel di bawah sebagai bottom sheet');
    assert(drawerMetrics.panel.y > 0 && drawerMetrics.panel.h < 844, 'drawer mobile tidak menutup seluruh tinggi layar');
    assert(drawerMetrics.buy && drawerMetrics.buy.bottom <= 844.5, 'tombol Beli via WhatsApp terlihat di viewport mobile');
    assert(drawerMetrics.overflow <= 1, 'tidak ada overflow horizontal saat drawer mobile terbuka');
    await mobile.screenshot('/tmp/opencode/e2e-shots/mobile-drawer.png');

    // increment/decrement on mobile
    await mobile.evaluate(clickExpr('.site-cart-layer[role="dialog"] button[aria-label="Tambah jumlah Scrunchie Batik"]'));
    await sleep(250);
    ms = await mobile.evaluate(stateExpr);
    assert(ms.drawer.text.includes('3 item') && ms.drawer.text.includes('Rp 39.000'), 'increment mobile berfungsi');
    await mobile.evaluate(clickExpr('.site-cart-layer[role="dialog"] button[aria-label="Kurangi jumlah Scrunchie Batik"]'));
    await sleep(250);
    ms = await mobile.evaluate(stateExpr);
    assert(ms.drawer.text.includes('2 item') && ms.drawer.text.includes('Rp 29.000'), 'decrement mobile berfungsi');

    // close via backdrop mousedown
    const backdropClicked = await mobile.evaluate(`(() => { const d = document.querySelector('.site-cart-layer[role="dialog"]'); const backdrop = d.querySelector(':scope > div[aria-hidden="true"]'); if (!backdrop) return false; backdrop.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; })()`);
    assert(backdropClicked, 'dispatch klik backdrop mobile');
    await sleep(100);
    const mobileClosing = await mobile.evaluate(panelTransformExpr);
    assert(
      mobileClosing &&
        mobileClosing.dataOpen === 'false' &&
        mobileClosing.transitionProperty.includes('transform') &&
        mobileClosing.timing.includes('cubic-bezier(0.4, 0, 1, 1)'),
      'drawer mobile memakai transisi slide-out ke bawah saat ditutup',
    );
    assert(
      mobileClosing.rectY > mobileEnterDone.rectY + 1 && mobileClosing.scrollLeft === 0,
      'panel mobile terlihat bergeser turun saat ditutup',
    );
    assert(
      mobileClosing.duration === mobileEnterFirst.duration &&
        mobileEnterFirst.timing.includes('cubic-bezier(0, 0, 0.6, 1)'),
      'transisi masuk mobile adalah kebalikan transisi keluar dengan durasi sama',
    );
    await mobile.waitFor(`!document.querySelector('.site-cart-layer[role="dialog"]')`, { label: 'mobile drawer closed backdrop' });
    await sleep(350);
    ms = await mobile.evaluate(stateExpr);
    assert(!ms.drawer && ms.bar && ms.bar.text.includes('Rp 29.000'), 'klik backdrop menutup drawer mobile dan bar kembali tampil');

    // drawer scroll with many items? add several products to check scroll
    await mobile.evaluate(clickExpr('.site-cart-layer:not([role="dialog"]) button[aria-label^="Buka keranjang"]'));
    await sleep(520);
    await mobile.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await mobile.waitFor(`!document.querySelector('.site-cart-layer[role="dialog"]')`, { label: 'mobile drawer closed last' });

    console.log('\nmobile consoleErrors:', mobile.consoleErrors);
    console.log('mobile pageErrors:', mobile.pageErrors);
  } finally {
    await mobile.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
