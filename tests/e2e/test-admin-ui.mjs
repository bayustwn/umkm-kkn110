import fs from 'node:fs';
import { launch, assert, section, sleep } from './cdp.mjs';

const SHOTS = '/tmp/opencode/e2e-shots';

const credentialsSource = fs.readFileSync(
  new URL('../../src/pages/admin/login/credentials.ts', import.meta.url),
  'utf8',
);
const expectedUsername = credentialsSource.match(/username:\s*'([^']+)'/)?.[1];
const expectedPassword = credentialsSource.match(/password:\s*'([^']+)'/)?.[1];

const PEXELS_IMG =
  'https://images.pexels.com/photos/1/a.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop';
const PEXELS_UMKM_IMG =
  'https://images.pexels.com/photos/2/b.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop';

const newsItems = [
  { id: 'n1', title: 'Berita Satu', content: '<p>Isi berita satu</p>', image: PEXELS_IMG, created_at: '2026-12-20T10:00:00.000Z' },
  { id: 'n2', title: 'Berita Dua', content: 'Isi berita dua', image: null, created_at: '2026-12-10T10:00:00.000Z' },
  { id: 'n3', title: 'Berita Tiga', content: '<p>Isi tiga</p>', image: null, created_at: '2026-11-15T10:00:00.000Z' },
  { id: 'n4', title: 'Berita Empat', content: '<p>Isi empat</p>', image: null, created_at: '2026-10-01T10:00:00.000Z' },
  { id: 'n5', title: 'Berita Lima', content: '<p>Isi lima</p>', image: null, created_at: '2026-09-20T10:00:00.000Z' },
  { id: 'n6', title: 'Berita Enam', content: '<p>Isi enam</p>', image: null, created_at: '2026-09-10T10:00:00.000Z' },
  { id: 'n7', title: 'Berita Tujuh', content: '<p>Isi tujuh</p>', image: null, created_at: '2026-09-01T10:00:00.000Z' },
  { id: 'n8', title: 'Berita Delapan', content: '<p>Isi delapan</p>', image: null, created_at: '2026-08-20T10:00:00.000Z' },
];

const umkmItems = [
  { id: 'u1', name: 'Batik Ayu Manukan', description: 'Batik lokal', address: 'Manukan Wetan', image: PEXELS_UMKM_IMG, status: 'active', category: 'Fashion', lowestPrice: 10000, productCount: 2 },
  { id: 'u2', name: 'Kedai Kopi', description: 'Kopi enak', address: 'Jl. Manukan', image: null, status: 'pending', category: 'Kuliner', lowestPrice: 18000, productCount: 1 },
  { id: 'u3', name: 'Butik Muslimah', description: 'Busana muslim', address: 'Manukan', image: null, status: 'active', category: 'Fashion', lowestPrice: 25000, productCount: 3 },
  { id: 'u4', name: 'Warung Sate', description: 'Sate ayam', address: 'Manukan', image: null, status: 'pending', category: 'Kuliner', lowestPrice: 15000, productCount: 1 },
];

const categories = [
  { id: 'c1', name: 'Fashion' },
  { id: 'c2', name: 'Kuliner' },
];

const umkmDetail = {
  id: 'u1',
  name: 'Batik Ayu Manukan',
  description: 'Batik lokal',
  image: PEXELS_UMKM_IMG,
  address: 'Manukan Wetan',
  phone: '081234567901',
  latitude: -7.259,
  longitude: 112.676,
  status: 'active',
  category: { id: 'c1', name: 'Fashion' },
  product: [
    { id: 'p1', name: 'Scrunchie Batik', description: 'Kain', price: 10000, image: null },
    { id: 'p2', name: 'Kemeja Batik', description: '', price: 19000, image: null },
  ],
};

const CORS_HEADERS = [
  { name: 'Access-Control-Allow-Origin', value: '*' },
  { name: 'Access-Control-Allow-Headers', value: '*' },
  { name: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,PATCH,DELETE,OPTIONS' },
  { name: 'Content-Type', value: 'application/json' },
];

function makeMockToken() {
  const payload = Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }),
  ).toString('base64url');
  return `e30.${payload}.sig`;
}

function apiResponse(url, method) {
  const { pathname } = new URL(url);
  if (method === 'POST' && pathname === '/user/login') {
    return { token: makeMockToken(), message: 'Berhasil login' };
  }
  if (method !== 'GET') return { data: { id: 'mock-id' }, message: 'Berhasil' };
  if (pathname === '/user/info') {
    return { data: { telp: '08123456789', email: 'admin@example.com', instagram: '@umkm' } };
  }
  if (pathname === '/news') return { data: newsItems };
  if (/^\/news\/other\//.test(pathname)) return { data: newsItems.slice(1, 4) };
  if (/^\/news\//.test(pathname)) {
    const id = pathname.split('/').pop();
    return { data: newsItems.find((item) => item.id === id) ?? newsItems[0] };
  }
  if (pathname === '/umkm/admin') return { data: umkmItems };
  if (/^\/umkm\/admin\//.test(pathname)) return { data: umkmDetail };
  if (pathname === '/umkm/category') return { data: categories };
  if (pathname === '/umkm') return { data: [] };
  return { data: [] };
}

async function setupMockApi(page) {
  page.loginRequests = [];
  await page.send('Fetch.enable', {
    patterns: [
      {
        urlPattern: 'https://api-umkm.bayusetiawan.web.id/*',
        requestStage: 'Request',
      },
    ],
  });
  page.on('Fetch.requestPaused', async (params) => {
    const { requestId, request } = params;
    const method = request.method.toUpperCase();
    try {
      if (method === 'OPTIONS') {
        await page.send('Fetch.fulfillRequest', {
          requestId,
          responseCode: 204,
          responseHeaders: CORS_HEADERS,
        });
        return;
      }
      if (method === 'POST' && new URL(request.url).pathname === '/user/login') {
        try {
          page.loginRequests.push(JSON.parse(request.postData || '{}'));
        } catch {
          page.loginRequests.push({});
        }
      }
      const payload = apiResponse(request.url, method);
      const body = Buffer.from(JSON.stringify(payload)).toString('base64');
      await page.send('Fetch.fulfillRequest', {
        requestId,
        responseCode: 200,
        responseHeaders: CORS_HEADERS,
        body,
      });
    } catch (error) {
      console.error('mock api error:', error);
    }
  });
}

async function setAuthCookie(page) {
  const token = makeMockToken();
  await page.evaluate(`document.cookie = ${JSON.stringify(`token=${token}; path=/`)}`);
}

const clickSelectorExpr = (selector) => `(() => {
  const el = document.querySelector(${JSON.stringify(selector)});
  if (!el) return false;
  el.focus();
  el.click();
  return true;
})()`;

const clickTextExpr = (selector, text) => `(() => {
  const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find(e => e.textContent.replace(/\\s+/g, ' ').trim().includes(${JSON.stringify(text)}));
  if (!el) return false;
  el.focus();
  el.click();
  return true;
})()`;

const setInputExpr = (selector, value) => `(() => {
  const input = document.querySelector(${JSON.stringify(selector)});
  if (!input) return false;
  const proto = input instanceof HTMLInputElement ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  setter.call(input, ${JSON.stringify(value)});
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
})()`;

const setSelectExpr = (selector, value) => `(() => {
  const el = document.querySelector(${JSON.stringify(selector)});
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
  setter.call(el, ${JSON.stringify(value)});
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
})()`;

const activeInfoExpr = `(() => {
  const el = document.activeElement;
  return {
    tag: el?.tagName,
    id: el?.id || null,
    label: el?.getAttribute?.('aria-label') || null,
    text: el?.textContent?.replace(/\\s+/g, ' ').trim().slice(0, 60) || null,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    bodyOverflow: document.body.style.overflow,
  };
})()`;

async function main() {
  section('Admin auth guard & login page');
  const page = await launch({ width: 1440, height: 1000 });
  try {
    await setupMockApi(page);
    await page.navigate('/admin/login');
    await page.waitFor(`document.querySelector('h1')?.textContent === 'Masuk Admin'`, {
      label: 'login page',
    });
    let info = await page.evaluate(`(() => ({
      h1: document.querySelector('h1')?.textContent,
      labels: [...document.querySelectorAll('label')].map(l => l.textContent.trim()),
      inputs: document.querySelectorAll('input').length,
      username: document.querySelector('#username')?.value,
      password: document.querySelector('#password')?.value,
      passwordType: document.querySelector('#password')?.type,
      removedCopy: !document.body.textContent.includes('Username dan password sudah terisi') && !document.body.textContent.includes('Panel Admin') && !document.body.textContent.includes('Kembali ke situs'),
      visualPanel: getComputedStyle(document.querySelector('main > section')).display,
      bgImg: (() => { const img = document.querySelector('img[src="/images/manukan.jpg"]'); return img ? { w: img.getAttribute('width'), h: img.getAttribute('height') } : null; })(),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      bodyHeight: document.body.scrollHeight,
    }))()`);
    console.log('  login:', JSON.stringify(info));
    assert(info.h1 === 'Masuk Admin' && info.labels.includes('Username') && info.labels.includes('Password'), 'login page menampilkan label form');
    assert(info.inputs === 2, 'login page punya 2 input');
    assert(
      expectedUsername === 'admin' && expectedPassword && info.username === expectedUsername && info.password === expectedPassword,
      'username dan password admin sudah terisi dari kredensial database',
    );
    assert(info.passwordType === 'password' && info.removedCopy, 'password tersamar dan teks bantuan, label Panel Admin, serta footer sudah dihapus');
    assert(info.visualPanel !== 'none' && info.bgImg?.w === '1600' && info.bgImg?.h === '1200', 'panel visual login dan background berdimensi eksplisit tampil di desktop');
    assert(info.overflow <= 1 && info.bodyHeight <= 1000, 'login page desktop tanpa overflow');

    assert(await page.evaluate(clickSelectorExpr('button[aria-label="Tampilkan password"]')), 'tampilkan password');
    assert(await page.evaluate(`document.querySelector('#password')?.type === 'text'`), 'toggle password menampilkan teks');
    assert(await page.evaluate(clickSelectorExpr('button[aria-label="Sembunyikan password"]')), 'sembunyikan password');
    assert(await page.evaluate(`document.querySelector('#password')?.type === 'password'`), 'toggle password kembali tersamar');

    // Ubah isi form lalu refresh: nilai kembali terisi kredensial default.
    assert(await page.evaluate(setInputExpr('#username', 'user-lain')), 'ubah username');
    assert(await page.evaluate(setInputExpr('#password', 'password-lain')), 'ubah password');
    assert(
      await page.evaluate(`document.querySelector('#username').value === 'user-lain' && document.querySelector('#password').value === 'password-lain'`),
      'form mengikuti perubahan user',
    );
    await page.send('Page.reload', { ignoreCache: true });
    await page.waitFor(`document.querySelector('h1')?.textContent === 'Masuk Admin'`, {
      label: 'login page reloaded',
    });
    assert(
      await page.evaluate(`document.querySelector('#username').value === ${JSON.stringify(expectedUsername)} && document.querySelector('#password').value === ${JSON.stringify(expectedPassword)}`),
      'setelah refresh username dan password terisi lagi',
    );

    // Klik Masuk langsung dengan kredensial yang sudah terisi.
    assert(await page.evaluate(clickSelectorExpr('button[type="submit"]')), 'klik tombol Masuk');
    await page.waitFor(`location.pathname === '/admin/dashboard'`, { label: 'login success redirect' });
    const loginRequest = page.loginRequests.at(-1);
    assert(
      loginRequest?.username === expectedUsername && loginRequest?.password === expectedPassword,
      'login mengirim kredensial default yang sinkron dengan database',
    );
    assert(
      await page.evaluate(`document.cookie.includes('token=')`),
      'login berhasil menyimpan token dan membuka dashboard',
    );
    await page.waitFor(
      `[...document.querySelectorAll('[role="status"]')].some(el => el.textContent.includes('Berhasil login'))`,
      { label: 'login success toast' },
    );
    assert(
      await page.evaluate(`[...document.querySelectorAll('[role="status"]')].some(el => el.textContent.includes('Berhasil login'))`),
      'toast login berhasil tampil',
    );

    // Logout dari sidebar: toast tampil, token dihapus, dan kembali ke halaman login.
    await page.waitFor(`!![...document.querySelectorAll('aside button')].find(b => b.textContent.trim() === 'Logout')`, {
      label: 'logout button',
    });
    assert(await page.evaluate(`(() => { const btn = [...document.querySelectorAll('aside button')].find(b => b.textContent.trim() === 'Logout'); btn.click(); return true; })()`), 'buka konfirmasi Logout');
    await page.waitFor(`!!document.querySelector('[role="dialog"]')`, { label: 'logout modal open' });
    assert(await page.evaluate(`(() => { const btn = [...document.querySelectorAll('[role="dialog"] button')].find(b => b.textContent.trim() === 'Logout'); btn.click(); return true; })()`), 'konfirmasi Logout');
    await page.waitFor(`location.pathname === '/admin/login'`, { label: 'logout redirect' });
    await page.waitFor(
      `[...document.querySelectorAll('[role="status"]')].some(el => el.textContent.includes('Berhasil logout'))`,
      { label: 'logout toast' },
    );
    assert(
      await page.evaluate(`[...document.querySelectorAll('[role="status"]')].some(el => el.textContent.includes('Berhasil logout')) && !document.cookie.includes('token=')`),
      'toast logout tampil dan token dihapus',
    );

    await page.navigate('/admin/dashboard');
    await page.waitFor(`location.pathname === '/admin/login'`, { label: 'redirect to login' });
    assert(await page.evaluate(`location.pathname === '/admin/login'`), 'admin tanpa token diarahkan ke /admin/login');

    await setAuthCookie(page);
    await page.navigate('/admin/dashboard');
    await page.waitFor(`document.querySelector('h1')?.textContent === 'Dashboard'`, {
      label: 'dashboard loaded',
    });
    await page.waitFor(`document.querySelectorAll('section').length >= 2`, {
      label: 'dashboard sections',
    });
    info = await page.evaluate(`(() => ({
      h1: document.querySelector('h1')?.textContent,
      subtitle: document.querySelector('h1')?.nextElementSibling?.textContent,
      stats: [...document.querySelectorAll('dl > div')].map(g => [g.querySelector('dt')?.textContent.trim(), g.querySelector('dd p')?.textContent.trim()]),
      h2s: [...document.querySelectorAll('h2')].map(h => h.textContent.trim()),
      cards: document.querySelectorAll('section').length,
      rows: document.querySelectorAll('section tbody tr').length,
      subtitles: [...document.querySelectorAll('section h2 + p')].map(p => p.textContent.trim()),
      quickLinks: [...document.querySelectorAll('main header a')].map(a => [a.textContent.trim(), a.getAttribute('href')]),
      viewAll: [...document.querySelectorAll('section > div:first-child a')].map(a => a.getAttribute('href')),
      rowLinks: [...document.querySelectorAll('section tbody tr a')].map(a => a.getAttribute('href')),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      menuBtnDisplay: getComputedStyle(document.querySelector('button[aria-controls="admin-sidebar"]')).display,
    }))()`);
    console.log('  dashboard:', JSON.stringify(info));
    assert(
      info.subtitle === 'Ringkasan berita dan UMKM Kelurahan Manukan Wetan.',
      'subjudul dashboard tampil',
    );
    assert(
      JSON.stringify(info.stats) ===
        JSON.stringify([
          ['Total Berita', '8'],
          ['UMKM Aktif', '2'],
          ['UMKM Pending', '2'],
          ['Total UMKM', '4'],
        ]),
      'statistik dashboard sesuai data mock (8 berita, 2 aktif, 2 pending, 4 UMKM)',
    );
    assert(info.h2s.includes('Ringkasan Berita') && info.h2s.includes('Ringkasan UMKM'), 'ringkasan berita & UMKM tampil');
    assert(
      info.subtitles.join('|') === '3 terbaru dari 8 berita|3 terbaru dari 4 UMKM',
      'subjudul ringkasan menampilkan jumlah terbaru dan total',
    );
    assert(
      JSON.stringify(info.quickLinks) ===
        JSON.stringify([
          ['Tambah UMKM', '/admin/umkm/tambah'],
          ['Tambah Berita', '/admin/berita/tambah'],
        ]),
      'tombol aksi cepat dashboard mengarah ke form tambah',
    );
    assert(
      info.viewAll.join(',') === '/admin/berita,/admin/umkm',
      'tautan Lihat semua mengarah ke daftar berita & UMKM',
    );
    assert(info.cards >= 2 && info.rows === 6, 'ringkasan menampilkan 3 berita dan 3 UMKM');
    assert(
      info.rowLinks[0] === '/admin/berita/edit/n1' && info.rowLinks[3] === '/admin/umkm/edit/u1',
      'baris ringkasan mengarah ke halaman edit',
    );
    assert(info.overflow <= 1, 'dashboard desktop tanpa overflow');
    assert(info.menuBtnDisplay === 'none', 'tombol menu admin tersembunyi di desktop');
    await page.screenshot(`${SHOTS}/admin-dashboard.png`);

    assert(await page.evaluate(`(() => { document.querySelector('section tbody tr')?.click(); return true; })()`), 'klik baris berita pertama');
    await page.waitFor(`location.pathname === '/admin/berita/edit/n1'`, { label: 'dashboard row navigate' });
    await page.waitFor(`document.querySelector('h1')?.textContent === 'Edit Berita'`, { label: 'dashboard row edit page' });

    section('Admin news list: search, date filter, pagination, modals');
    await page.navigate('/admin/berita');
    await page.waitFor(`document.querySelector('h1')?.textContent === 'Kelola Berita'`, {
      label: 'admin news loaded',
    });
    await page.waitFor(`document.querySelectorAll('main article').length === 6`, {
      label: 'news first page',
    });
    info = await page.evaluate(`(() => ({
      cards: document.querySelectorAll('main article').length,
      headings: [...document.querySelectorAll('main h1, main h2, main h3')].map(h => h.tagName + ':' + h.textContent.trim().slice(0, 30)),
      img: (() => { const img = document.querySelector('main article img'); return img ? { srcset: !!img.getAttribute('srcset'), w: img.getAttribute('width'), h: img.getAttribute('height'), loading: img.getAttribute('loading') } : null; })(),
      more: [...document.querySelectorAll('button')].some(b => b.textContent.includes('Lihat Lebih Banyak')),
    }))()`);
    console.log('  news list:', JSON.stringify(info));
    assert(info.cards === 6 && info.more, '6 berita tampil + tombol Lihat Lebih Banyak');
    assert(info.img?.srcset && info.img.w === '1200' && info.img.h === '800' && info.img.loading === 'lazy', 'thumbnail berita responsif dengan dimensi');
    assert(info.headings[0] === 'H1:Kelola Berita', 'judul halaman admin memakai h1');

    assert(await page.evaluate(clickTextExpr('button', 'Lihat Lebih Banyak')), 'klik Lihat Lebih Banyak');
    await page.waitFor(`document.querySelectorAll('main article').length === 8`, { label: 'news page 2' });
    assert(await page.evaluate(`new URLSearchParams(location.search).get('halaman') === '2'`), 'halaman tersimpan di query URL');
    assert(await page.evaluate(`document.querySelector('main h1').textContent === 'Kelola Berita'`), 'h1 tetap tunggal setelah pagination');

    // Search
    assert(await page.evaluate(setInputExpr('input[aria-label="Cari berita"]', 'Dua')), 'ketik pencarian berita');
    await sleep(400);
    info = await page.evaluate(`({ cards: [...document.querySelectorAll('main article h2')].map(h => h.textContent.trim()), q: new URLSearchParams(location.search).get('q'), halaman: new URLSearchParams(location.search).get('halaman') })`);
    console.log('  news search:', JSON.stringify(info));
    assert(info.cards.length === 1 && info.cards[0] === 'Berita Dua', 'pencarian menyaring berita');
    assert(info.q === 'Dua' && info.halaman === null, 'pencarian tersimpan di URL dan mereset halaman');
    assert(await page.evaluate(clickSelectorExpr('button[aria-label="Hapus pencarian"]')), 'klik hapus pencarian');
    await sleep(300);
    assert(await page.evaluate(`document.querySelectorAll('main article').length === 6`), 'hapus pencarian mengembalikan daftar');

    // Date filter modal focus trap
    assert(await page.evaluate(clickTextExpr('button', 'Filter Tanggal')), 'klik Filter Tanggal');
    await page.waitFor(`!!document.querySelector('[role="dialog"]')`, { label: 'date modal open' });
    await sleep(300);
    info = await page.evaluate(activeInfoExpr);
    assert(info.id === 'admin-date-start-trigger', 'fokus awal modal tanggal di trigger tanggal awal');
    assert(info.bodyOverflow === 'hidden', 'scroll body terkunci saat modal tanggal terbuka');
    const dialogInfo = await page.evaluate(`(() => { const d = document.querySelector('[role="dialog"]'); return { title: d.querySelector('h2')?.textContent, labelled: d.getAttribute('aria-labelledby') === d.querySelector('h2')?.id, modal: d.getAttribute('aria-modal') }; })()`);
    assert(dialogInfo.title === 'Pilih Rentang Tanggal' && dialogInfo.labelled && dialogInfo.modal === 'true', 'modal tanggal punya aria-labelledby & aria-modal');
    await page.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await page.waitFor(`!document.querySelector('[role="dialog"]')`, { label: 'date modal closed' });
    await sleep(250);
    info = await page.evaluate(activeInfoExpr);
    assert(info.text?.includes('Filter Tanggal'), 'fokus kembali ke tombol Filter Tanggal setelah modal ditutup');
    assert(info.bodyOverflow !== 'hidden', 'scroll body dipulihkan');

    // Date filter apply
    assert(await page.evaluate(clickTextExpr('button', 'Filter Tanggal')), 'buka modal tanggal lagi');
    await page.waitFor(`!!document.querySelector('[role="dialog"]')`, { label: 'date modal open 2' });
    await sleep(200);
    assert(await page.evaluate(setInputExpr('input[aria-label="Tanggal awal"]', '2026-12-01')), 'set tanggal awal');
    assert(await page.evaluate(setInputExpr('input[aria-label="Tanggal akhir"]', '2026-12-31')), 'set tanggal akhir');
    await sleep(200);
    assert(await page.evaluate(clickTextExpr('[role="dialog"] button', 'Terapkan')), 'klik Terapkan filter tanggal');
    await page.waitFor(`!document.querySelector('[role="dialog"]')`, { label: 'date modal closed 2' });
    await sleep(400);
    info = await page.evaluate(`({ cards: [...document.querySelectorAll('main article h2')].map(h => h.textContent.trim()), mulai: new URLSearchParams(location.search).get('mulai'), selesai: new URLSearchParams(location.search).get('selesai') })`);
    console.log('  news date filtered:', JSON.stringify(info));
    assert(info.cards.length === 2 && info.cards.includes('Berita Satu') && info.cards.includes('Berita Dua'), 'filter tanggal menyaring 2 berita Desember');
    assert(info.mulai === '2026-12-01' && info.selesai === '2026-12-31', 'rentang tanggal tersimpan di URL');
    assert(await page.evaluate(clickTextExpr('button', 'Reset Filter')), 'klik Reset Filter');
    await sleep(300);
    assert(await page.evaluate(`!new URLSearchParams(location.search).has('mulai') && document.querySelectorAll('main article').length === 6`), 'reset filter menghapus query & mengembalikan daftar');

    // Delete confirm modal focus trap
    await page.waitFor(`document.querySelectorAll('main article').length === 6`, { label: 'news cards before delete' });
    assert(await page.evaluate(`(() => { const btn = document.querySelector('main article button'); btn.focus(); btn.click(); return true; })()`), 'klik Hapus berita pertama');
    await page.waitFor(`!!document.querySelector('[role="dialog"]')`, { label: 'confirm modal open' });
    await sleep(250);
    info = await page.evaluate(activeInfoExpr);
    assert(info.text === 'Batal', 'fokus awal ConfirmModal di tombol Batal');
    assert(info.bodyOverflow === 'hidden', 'scroll terkunci saat ConfirmModal terbuka');
    await page.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await page.waitFor(`!document.querySelector('[role="dialog"]')`, { label: 'confirm modal closed' });
    await sleep(250);
    info = await page.evaluate(activeInfoExpr);
    assert(info.text === 'Hapus' && info.bodyOverflow !== 'hidden', 'Escape menutup ConfirmModal dan mengembalikan fokus ke tombol Hapus');
    await page.screenshot(`${SHOTS}/admin-news.png`);

    section('Admin UMKM list: filters, category modal, confirm modals');
    await page.navigate('/admin/umkm');
    await page.waitFor(`document.querySelector('h1')?.textContent === 'Kelola UMKM'`, {
      label: 'admin umkm loaded',
    });
    await page.waitFor(`document.querySelectorAll('main article').length === 4`, {
      label: 'umkm cards',
    });
    info = await page.evaluate(`(() => ({
      cards: document.querySelectorAll('main article').length,
      headings: [...document.querySelectorAll('main h1, main h2, main h3')].map(h => h.tagName + ':' + h.textContent.trim().slice(0, 28)),
      img: (() => { const img = document.querySelector('main article img'); return img ? { srcset: !!img.getAttribute('srcset'), w: img.getAttribute('width'), h: img.getAttribute('height') } : null; })(),
      asideVisible: getComputedStyle(document.querySelector('aside')).display !== 'none',
    }))()`);
    console.log('  umkm list:', JSON.stringify(info));
    assert(info.cards === 4 && info.asideVisible, '4 kartu UMKM & sidebar kategori tampil');
    assert(info.headings[0] === 'H1:Kelola UMKM' && info.headings.includes('H2:UMKM Manukan Wetan') && info.headings.some((h) => h.startsWith('H3:')), 'hierarki heading admin UMKM benar');
    assert(info.img?.srcset && info.img.w === '1200' && info.img.h === '800', 'foto UMKM admin responsif dengan dimensi');

    // Filter kategori + status + search via URL
    assert(await page.evaluate(clickTextExpr('aside label', 'Fashion')), 'pilih kategori Fashion');
    await sleep(300);
    info = await page.evaluate(`({ cards: [...document.querySelectorAll('main article h3')].map(h => h.textContent.trim()), kategori: new URLSearchParams(location.search).getAll('kategori') })`);
    assert(info.cards.length === 2 && info.kategori.join(',') === 'Fashion', 'filter kategori tersimpan di query URL');
    assert(await page.evaluate(setSelectExpr('select[aria-label="Filter status UMKM"]', 'pending')), 'pilih status pending');
    await sleep(300);
    assert(await page.evaluate(`document.querySelectorAll('main article').length === 0`), 'kombinasi kategori+status tanpa hasil');
    assert(await page.evaluate(setSelectExpr('select[aria-label="Filter status UMKM"]', 'all')), 'kembalikan status all');
    await sleep(250);
    assert(await page.evaluate(clickTextExpr('aside label', 'Fashion')), 'matikan filter Fashion');
    await sleep(300);
    assert(await page.evaluate(`document.querySelectorAll('main article').length === 4`), 'filter kategori mati mengembalikan 4 UMKM');

    // Search
    assert(await page.evaluate(setInputExpr('input[aria-label="Cari nama atau ID UMKM"]', 'kopi')), 'cari UMKM "kopi"');
    await sleep(300);
    info = await page.evaluate(`({ cards: [...document.querySelectorAll('main article h3')].map(h => h.textContent.trim()), q: new URLSearchParams(location.search).get('q') })`);
    assert(info.cards.length === 1 && info.cards[0] === 'Kedai Kopi' && info.q === 'kopi', 'pencarian UMKM menyaring & tersimpan di URL');
    assert(await page.evaluate(clickSelectorExpr('button[aria-label="Hapus pencarian"]')), 'hapus pencarian UMKM');
    await sleep(300);

    // Add category modal
    assert(await page.evaluate(clickTextExpr('aside button', 'Tambah')), 'klik Tambah kategori');
    await page.waitFor(`!!document.querySelector('[role="dialog"]')`, { label: 'add category modal' });
    await sleep(250);
    info = await page.evaluate(activeInfoExpr);
    assert(info.id === 'new-category-name', 'fokus awal modal kategori di input nama');
    await page.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await page.waitFor(`!document.querySelector('[role="dialog"]')`, { label: 'add category closed' });
    await sleep(250);
    info = await page.evaluate(activeInfoExpr);
    assert(info.text === 'Tambah' && info.bodyOverflow !== 'hidden', 'Escape menutup modal kategori & fokus kembali ke tombol Tambah');

    // Approve modal
    assert(await page.evaluate(clickTextExpr('main article button', 'Setujui')), 'klik Setujui UMKM pending');
    await page.waitFor(`!!document.querySelector('[role="dialog"]')`, { label: 'approve modal' });
    await sleep(250);
    const approveTitle = await page.evaluate(`document.querySelector('[role="dialog"] h2')?.textContent`);
    assert(approveTitle === 'Konfirmasi Setujui UMKM', 'modal konfirmasi setujui tampil');
    await page.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await page.waitFor(`!document.querySelector('[role="dialog"]')`, { label: 'approve modal closed' });
    await sleep(200);

    // Delete UMKM modal
    assert(await page.evaluate(clickTextExpr('main article button', 'Hapus')), 'klik Hapus UMKM');
    await page.waitFor(`!!document.querySelector('[role="dialog"]')`, { label: 'delete umkm modal' });
    await sleep(250);
    const deleteTitle = await page.evaluate(`document.querySelector('[role="dialog"] h2')?.textContent`);
    assert(deleteTitle === 'Konfirmasi Hapus UMKM', 'modal konfirmasi hapus UMKM tampil');
    await page.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await page.waitFor(`!document.querySelector('[role="dialog"]')`, { label: 'delete umkm closed' });
    await sleep(200);

    // Delete category modal
    assert(await page.evaluate(clickSelectorExpr('button[aria-label="Hapus kategori Fashion"]')), 'klik hapus kategori Fashion');
    await page.waitFor(`!!document.querySelector('[role="dialog"]')`, { label: 'delete category modal' });
    await sleep(250);
    const catDeleteTitle = await page.evaluate(`document.querySelector('[role="dialog"] h2')?.textContent`);
    assert(catDeleteTitle === 'Konfirmasi Hapus Kategori', 'modal konfirmasi hapus kategori tampil');
    await page.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await page.waitFor(`!document.querySelector('[role="dialog"]')`, { label: 'delete category closed' });
    await sleep(200);
    await page.screenshot(`${SHOTS}/admin-umkm.png`);

    section('Admin sidebar: settings modal & logout confirm');
    assert(await page.evaluate(`(() => { const btn = [...document.querySelectorAll('aside button')].find(b => b.textContent.trim() === 'Pengaturan'); btn.focus(); btn.click(); return true; })()`), 'buka Pengaturan dari sidebar');
    await page.waitFor(`!!document.querySelector('[role="dialog"]')`, { label: 'settings modal open' });
    await sleep(300);
    info = await page.evaluate(`(() => ({ ...(${activeInfoExpr}), title: document.querySelector('[role="dialog"] h2')?.textContent, telp: document.querySelector('#settings-telp')?.value, labels: [...document.querySelectorAll('[role="dialog"] label')].map(l => l.textContent.trim()) }))()`);
    console.log('  settings modal:', JSON.stringify(info));
    assert(info.title === 'Pengaturan Profil' && info.id === 'settings-telp' && info.telp === '08123456789', 'modal pengaturan terisi data user & fokus di input telepon');
    assert(info.labels.includes('Nomor Telepon') && info.labels.includes('Email') && info.labels.includes('Konfirmasi Password Baru'), 'semua label form pengaturan terhubung');
    await page.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await page.waitFor(`!document.querySelector('[role="dialog"]')`, { label: 'settings closed' });
    await sleep(250);
    info = await page.evaluate(activeInfoExpr);
    assert(info.text === 'Pengaturan' && info.bodyOverflow !== 'hidden', 'Escape menutup pengaturan & fokus kembali ke tombol Pengaturan');

    assert(await page.evaluate(`(() => { const btn = [...document.querySelectorAll('aside button')].find(b => b.textContent.trim() === 'Logout'); btn.focus(); btn.click(); return true; })()`), 'buka konfirmasi Logout');
    await page.waitFor(`!!document.querySelector('[role="dialog"]')`, { label: 'logout modal open' });
    await sleep(250);
    const logoutTitle = await page.evaluate(`document.querySelector('[role="dialog"] h2')?.textContent`);
    assert(logoutTitle === 'Konfirmasi Logout', 'modal konfirmasi logout tampil');
    await page.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await page.waitFor(`!document.querySelector('[role="dialog"]')`, { label: 'logout closed' });
    await sleep(200);

    section('Admin news form (add & edit)');
    await page.navigate('/admin/berita/tambah');
    await page.waitFor(`document.querySelector('h1')?.textContent === 'Tambah Berita'`, { label: 'add news page' });
    info = await page.evaluate(`(() => ({
      title: document.querySelector('#news-title')?.placeholder,
      editor: document.querySelector('#news-content')?.getAttribute('contenteditable'),
      submitDisabled: [...document.querySelectorAll('button[type="submit"]')].find(b => b.textContent.includes('Tambah Berita'))?.disabled,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      h1Count: document.querySelectorAll('h1').length,
    }))()`);
    console.log('  add news:', JSON.stringify(info));
    assert(info.title === 'Masukkan judul berita' && info.editor === 'true', 'form tambah berita punya input judul & editor');
    assert(info.submitDisabled === true && info.overflow <= 1 && info.h1Count === 1, 'submit disabled saat kosong, tanpa overflow, satu h1');
    assert(await page.evaluate(clickTextExpr('button', 'Batal')), 'klik Batal di form tambah berita');
    await page.waitFor(`location.pathname === '/admin/berita'`, { label: 'back to news list' });

    await page.navigate('/admin/berita/edit/n1');
    await page.waitFor(`document.querySelector('h1')?.textContent === 'Edit Berita'`, { label: 'edit news page' });
    info = await page.evaluate(`(() => ({
      title: document.querySelector('#news-title')?.value,
      submitText: [...document.querySelectorAll('button[type="submit"]')].map(b => b.textContent.trim())[0],
      submitDisabled: [...document.querySelectorAll('button[type="submit"]')][0]?.disabled,
      hasPreview: !!document.querySelector('img[alt="Preview"]'),
    }))()`);
    console.log('  edit news:', JSON.stringify(info));
    assert(info.title === 'Berita Satu' && info.submitText === 'Perbarui Berita' && info.submitDisabled === false, 'form edit berita terisi & tombol Perbarui aktif');
    assert(info.hasPreview, 'preview gambar berita lama tampil');

    section('Admin UMKM forms (add & edit, 3 steps)');
    await page.navigate('/admin/umkm/tambah');
    await page.waitFor(`document.querySelector('h1')?.textContent === 'Tambah UMKM'`, { label: 'add umkm page' });
    info = await page.evaluate(`(() => ({
      steps: document.querySelectorAll('ol li').length,
      nextDisabled: [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Selanjutnya')?.disabled,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      h1Count: document.querySelectorAll('h1').length,
    }))()`);
    console.log('  add umkm step 1:', JSON.stringify(info));
    assert(info.steps === 3 && info.nextDisabled === true && info.overflow <= 1 && info.h1Count === 1, 'step 1 tambah UMKM valid & tanpa overflow');

    assert(await page.evaluate(setInputExpr('#umkm-nama', 'Usaha Baru')), 'isi nama UMKM');
    assert(await page.evaluate(setInputExpr('#umkm-telp', '081234567890')), 'isi telepon UMKM');
    assert(await page.evaluate(setInputExpr('#umkm-deskripsi', 'Deskripsi usaha baru')), 'isi deskripsi UMKM');
    assert(await page.evaluate(setSelectExpr('#umkm-kategori', 'c1')), 'pilih kategori');
    await sleep(250);
    assert(await page.evaluate(`[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Selanjutnya')?.disabled === true`), 'tombol Selanjutnya tetap disabled tanpa foto');
    const uploaded = await page.evaluate(`(() => {
      const input = document.querySelector('#umkm-foto');
      if (!input) return false;
      const dt = new DataTransfer();
      dt.items.add(new File(['fake-image'], 'foto.png', { type: 'image/png' }));
      input.files = dt.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    })()`);
    assert(uploaded, 'set file foto UMKM');
    await sleep(400);
    assert(await page.evaluate(`[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Selanjutnya')?.disabled === false`), 'tombol Selanjutnya aktif setelah foto diisi');
    assert(await page.evaluate(clickTextExpr('button', 'Selanjutnya')), 'klik Selanjutnya ke step 2');
    await page.waitFor(`!!document.querySelector('#umkm-alamat')`, { label: 'umkm step 2' });
    await sleep(400);
    info = await page.evaluate(`({ hasMap: !!document.querySelector('.leaflet-container'), nextDisabled: [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Selanjutnya')?.disabled })`);
    assert(info.hasMap && info.nextDisabled === true, 'step 2 menampilkan peta & Selanjutnya disabled sebelum alamat diisi');
    assert(await page.evaluate(setInputExpr('#umkm-alamat', 'Jl. Manukan Wetan No. 1')), 'isi alamat');
    await sleep(250);
    assert(await page.evaluate(clickTextExpr('button', 'Selanjutnya')), 'klik Selanjutnya ke step 3');
    await page.waitFor(`document.querySelector('h2')?.textContent === 'Produk UMKM'`, { label: 'umkm step 3' });
    info = await page.evaluate(`({ addBtn: [...document.querySelectorAll('button')].some(b => b.textContent.includes('Tambah Produk')), submit: [...document.querySelectorAll('button[type="submit"]')].map(b => b.textContent.trim())[0], submitDisabled: [...document.querySelectorAll('button[type="submit"]')][0]?.disabled, overflow: document.documentElement.scrollWidth - window.innerWidth })`);
    console.log('  add umkm step 3:', JSON.stringify(info));
    assert(info.addBtn && info.submit === 'Tambah UMKM' && info.submitDisabled === true && info.overflow <= 1, 'step 3 menampilkan produk & submit disabled saat produk kosong');

    await page.navigate('/admin/umkm/edit/u1');
    await page.waitFor(`document.querySelector('h1')?.textContent === 'Edit UMKM'`, { label: 'edit umkm page' });
    info = await page.evaluate(`(() => ({ nama: document.querySelector('#umkm-nama')?.value, telp: document.querySelector('#umkm-telp')?.value, kategori: document.querySelector('#umkm-kategori')?.value, nextDisabled: [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Selanjutnya')?.disabled }))()`);
    console.log('  edit umkm step 1:', JSON.stringify(info));
    assert(info.nama === 'Batik Ayu Manukan' && info.telp === '081234567901' && info.kategori === 'c1' && info.nextDisabled === false, 'form edit UMKM terisi data awal');
    assert(await page.evaluate(clickTextExpr('button', 'Selanjutnya')), 'edit UMKM lanjut step 2');
    await page.waitFor(`!!document.querySelector('#umkm-alamat')`, { label: 'edit umkm step 2' });
    await sleep(300);
    assert(await page.evaluate(clickTextExpr('button', 'Selanjutnya')), 'edit UMKM lanjut step 3');
    await page.waitFor(`document.querySelector('h2')?.textContent === 'Produk UMKM'`, { label: 'edit umkm step 3' });
    info = await page.evaluate(`(() => ({
      products: [...document.querySelectorAll('input[id^="product-nama-"]')].map(i => i.value),
      removeBtns: document.querySelectorAll('button[aria-label^="Hapus produk"]').length,
      submit: [...document.querySelectorAll('button[type="submit"]')].map(b => b.textContent.trim())[0],
    }))()`);
    console.log('  edit umkm step 3:', JSON.stringify(info));
    assert(info.products.join(',') === 'Scrunchie Batik,Kemeja Batik' && info.removeBtns === 2 && info.submit === 'Perbarui UMKM', 'step 3 edit menampilkan 2 produk & tombol hapus');
    assert(await page.evaluate(clickSelectorExpr('button[aria-label="Hapus produk 2"]')), 'hapus produk kedua');
    await sleep(250);
    assert(await page.evaluate(`document.querySelectorAll('input[id^="product-nama-"]').length === 1 && document.querySelectorAll('button[aria-label^="Hapus produk"]').length === 0`), 'produk kedua terhapus & tombol hapus produk terakhir disembunyikan');

    console.log('\nconsoleErrors:', page.consoleErrors);
    console.log('pageErrors:', page.pageErrors);
    assert(page.consoleErrors.length === 0 && page.pageErrors.length === 0, 'tidak ada console/page error di admin desktop');
  } finally {
    await page.close();
  }

  section('Admin mobile 390: drawer, filter sheet, overflow');
  const mobile = await launch({ width: 390, height: 844, mobile: true });
  try {
    await setupMockApi(mobile);
    await mobile.navigate('/admin/login');
    await mobile.waitFor(`document.querySelector('h1')?.textContent === 'Masuk Admin'`, {
      label: 'mobile login',
    });
    const mobileLogin = await mobile.evaluate(`(() => ({
      username: document.querySelector('#username')?.value,
      password: document.querySelector('#password')?.value,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      bodyHeight: document.body.scrollHeight,
      layoutWidth: Math.round(document.querySelector('main').getBoundingClientRect().width),
      viewportWidth: window.innerWidth,
    }))()`);
    console.log('  mobile login:', JSON.stringify(mobileLogin));
    assert(
      mobileLogin.username === expectedUsername && mobileLogin.password === expectedPassword,
      'login mobile terisi kredensial default',
    );
    assert(
      mobileLogin.overflow <= 1 &&
        mobileLogin.bodyHeight <= 844 &&
        mobileLogin.layoutWidth === mobileLogin.viewportWidth,
      'login mobile memenuhi satu layar tanpa overflow',
    );
    await mobile.screenshot(`${SHOTS}/admin-login-mobile.png`);
    await setAuthCookie(mobile);

    await mobile.navigate('/admin/dashboard');
    await mobile.waitFor(`document.querySelector('h1')?.textContent === 'Dashboard'`, {
      label: 'mobile dashboard',
    });
    await mobile.waitFor(`document.querySelectorAll('section tbody tr').length === 6`, {
      label: 'mobile dashboard rows',
    });
    await sleep(400);
    const mobileDashboard = await mobile.evaluate(`(() => {
      const rows = [...document.querySelectorAll('section tbody tr')];
      const links = [...document.querySelectorAll('main header a')];
      const menuBtn = document.querySelector('button[aria-controls="admin-sidebar"]');
      const sidebar = document.querySelector('#admin-sidebar');
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        h1Top: document.querySelector('h1').getBoundingClientRect().top,
        stats: document.querySelectorAll('dl > div').length,
        rows: rows.length,
        quickLinks: links.map(a => ({ text: a.textContent.trim(), h: Math.round(a.getBoundingClientRect().height) })),
        menuDisplay: getComputedStyle(menuBtn).display,
        sidebarVisibility: getComputedStyle(sidebar).visibility,
      };
    })()`);
    console.log('  mobile dashboard:', JSON.stringify(mobileDashboard));
    assert(mobileDashboard.overflow <= 1, 'dashboard mobile tanpa overflow');
    assert(mobileDashboard.h1Top >= 44 && mobileDashboard.stats === 4 && mobileDashboard.rows === 6, 'statistik & ringkasan dashboard mobile tampil');
    assert(mobileDashboard.menuDisplay !== 'none' && mobileDashboard.sidebarVisibility === 'hidden', 'tombol menu tampil & sidebar tersembunyi di dashboard mobile');
    assert(mobileDashboard.quickLinks.length === 2 && mobileDashboard.quickLinks.every((l) => l.h >= 40), 'tombol aksi cepat dashboard mobile tersedia');
    await mobile.screenshot(`${SHOTS}/admin-dashboard-mobile.png`);

    await mobile.navigate('/admin/umkm');
    await mobile.waitFor(`document.querySelector('h1')?.textContent === 'Kelola UMKM'`, {
      label: 'mobile admin umkm',
    });
    await mobile.waitFor(`document.querySelectorAll('main article').length === 4`, {
      label: 'mobile umkm cards',
    });
    await sleep(400);
    let m = await mobile.evaluate(`(() => {
      const menuBtn = document.querySelector('button[aria-controls="admin-sidebar"]');
      const sidebar = document.querySelector('#admin-sidebar');
      const filterBtn = document.querySelector('button[aria-label="Filter Kategori"]');
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        menuDisplay: getComputedStyle(menuBtn).display,
        sidebarVisibility: getComputedStyle(sidebar).visibility,
        filterDisplay: filterBtn ? getComputedStyle(filterBtn).display : null,
        h1Top: document.querySelector('h1').getBoundingClientRect().top,
      };
    })()`);
    console.log('  mobile umkm:', JSON.stringify(m));
    assert(m.overflow <= 1, 'daftar UMKM mobile tanpa overflow');
    assert(m.menuDisplay !== 'none' && m.sidebarVisibility === 'hidden', 'tombol menu tampil & sidebar tersembunyi');
    assert(m.filterDisplay !== 'none' && m.h1Top >= 44, 'tombol filter mobile tampil & judul tidak tertutup tombol menu');

    // Mobile filter sheet
    assert(await mobile.evaluate(clickSelectorExpr('button[aria-label="Filter Kategori"]')), 'buka sheet filter kategori mobile');
    await mobile.waitFor(`!!document.querySelector('[role="dialog"]')`, { label: 'mobile filter sheet' });
    await sleep(400);
    m = await mobile.evaluate(`(() => { const d = document.querySelector('[role="dialog"]'); const r = d.getBoundingClientRect(); return { title: d.querySelector('h2')?.textContent, width: r.width, bottom: r.bottom, active: document.activeElement?.getAttribute('aria-label'), bodyOverflow: document.body.style.overflow, overflow: document.documentElement.scrollWidth - window.innerWidth }; })()`);
    console.log('  mobile filter sheet:', JSON.stringify(m));
    assert(m.title === 'Pilih Kategori' && Math.abs(m.width - 390) <= 1 && Math.abs(m.bottom - 844) <= 1, 'sheet filter tampil selebar layar di bawah');
    assert(m.active === 'Tutup filter kategori' && m.bodyOverflow === 'hidden' && m.overflow <= 1, 'sheet filter mengunci scroll & fokus awal di tombol tutup');
    await mobile.screenshot(`${SHOTS}/admin-mobile-filter.png`);
    await mobile.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await mobile.waitFor(`!document.querySelector('[role="dialog"]')`, { label: 'mobile filter closed' });
    await sleep(300);
    m = await mobile.evaluate(activeInfoExpr);
    assert(m.label === 'Filter Kategori' && m.bodyOverflow !== 'hidden', 'Escape menutup sheet & fokus kembali ke tombol filter');

    // Mobile sidebar drawer
    assert(await mobile.evaluate(clickSelectorExpr('button[aria-controls="admin-sidebar"]')), 'buka drawer sidebar mobile');
    await sleep(450);
    m = await mobile.evaluate(`(() => {
      const sidebar = document.querySelector('#admin-sidebar');
      const r = sidebar.getBoundingClientRect();
      return {
        visibility: getComputedStyle(sidebar).visibility,
        x: r.x,
        expanded: document.querySelector('button[aria-controls="admin-sidebar"]')?.getAttribute('aria-expanded'),
        active: document.activeElement?.getAttribute('aria-label'),
        bodyOverflow: document.body.style.overflow,
      };
    })()`);
    console.log('  mobile sidebar open:', JSON.stringify(m));
    assert(m.visibility === 'visible' && Math.abs(m.x) <= 1 && m.expanded === 'true', 'drawer sidebar terbuka');
    assert(m.active === 'Tutup menu admin' && m.bodyOverflow === 'hidden', 'drawer sidebar mengunci scroll & fokus di tombol tutup');
    await mobile.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await sleep(450);
    m = await mobile.evaluate(`(() => ({ visibility: getComputedStyle(document.querySelector('#admin-sidebar')).visibility, bodyOverflow: document.body.style.overflow, expanded: document.querySelector('button[aria-controls="admin-sidebar"]')?.getAttribute('aria-expanded') }))()`);
    assert(m.visibility === 'hidden' && m.bodyOverflow !== 'hidden' && m.expanded === 'false', 'Escape menutup drawer sidebar & memulihkan scroll');

    // Mobile news list + date modal
    await mobile.navigate('/admin/berita');
    await mobile.waitFor(`document.querySelector('h1')?.textContent === 'Kelola Berita'`, {
      label: 'mobile admin news',
    });
    await mobile.waitFor(`document.querySelectorAll('main article').length === 6`, {
      label: 'mobile news cards',
    });
    await sleep(400);
    m = await mobile.evaluate(`({ overflow: document.documentElement.scrollWidth - window.innerWidth, filterIcon: !!document.querySelector('button[aria-label="Filter tanggal"]'), addBtn: !!document.querySelector('button[aria-label="Tambah berita"]') })`);
    assert(m.overflow <= 1 && m.filterIcon && m.addBtn, 'daftar berita mobile rapi & tombol ikon tersedia');
    assert(await mobile.evaluate(clickSelectorExpr('button[aria-label="Filter tanggal"]')), 'buka modal tanggal mobile');
    await mobile.waitFor(`!!document.querySelector('[role="dialog"]')`, { label: 'mobile date modal' });
    await sleep(350);
    m = await mobile.evaluate(activeInfoExpr);
    assert(m.id === 'admin-date-start-trigger', 'modal tanggal mobile fokus di trigger awal');
    await mobile.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await mobile.waitFor(`!document.querySelector('[role="dialog"]')`, { label: 'mobile date modal closed' });
    await sleep(300);
    m = await mobile.evaluate(activeInfoExpr);
    assert(m.label === 'Filter tanggal', 'fokus kembali ke tombol ikon filter tanggal');

    await mobile.screenshot(`${SHOTS}/admin-mobile-news.png`);
    console.log('\nmobile consoleErrors:', mobile.consoleErrors);
    console.log('mobile pageErrors:', mobile.pageErrors);
    assert(mobile.consoleErrors.length === 0 && mobile.pageErrors.length === 0, 'tidak ada console/page error di admin mobile');
  } finally {
    await mobile.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
