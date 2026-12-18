const app = document.querySelector('#app');
const modalRoot = document.querySelector('#modal-root');
const toastRoot = document.querySelector('#toast-root');
const state = { token: localStorage.getItem('jc-token') || '', user: null, profile: null, categories: [], menuOpen: false, loading: false };

const iconPaths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
  briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2"/>',
  bookmark: '<path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-3.8L6 21V4.8Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 8a4 4 0 0 1-2.8 3.8M20 21v-2a4 4 0 0 0-2.8-3.8"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  money: '<path d="M3 6h18v12H3z"/><circle cx="12" cy="12" r="3"/><path d="M7 9a2 2 0 0 1-2 2m12 4a2 2 0 0 1 2-2"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  logout: '<path d="M10 17l5-5-5-5M15 12H3m9-9h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 21v-4h6v4M8 7h2m4 0h2M8 11h2m4 0h2"/>',
  chart: '<path d="M4 19V5m0 14h17M8 15l3-4 3 2 5-6"/>',
  shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z"/>',
  spark: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/>',
};
function icon(name, size = 18) { return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name] || iconPaths.grid}</svg>`; }
function esc(value = '') { return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }
function initials(value = '') { return String(value).split(/\s+/).filter(Boolean).slice(0, 2).map(s => s[0]).join('').toUpperCase() || 'JC'; }
function tone(value = '') { return [...String(value)].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4; }
function fmtDate(value) { if (!value) return '—'; return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value)); }
function statusLabel(value) { return ({ pending: 'Menunggu', processing: 'Diproses', accepted: 'Diterima', rejected: 'Ditolak', published: 'Tayang', closed: 'Ditutup', draft: 'Draf' })[value] || value; }
function statusPill(value) { return `<span class="status status-${esc(value)}">${esc(statusLabel(value))}</span>`; }
function money(value) { return value ? 'Rp ' + new Intl.NumberFormat('id-ID').format(value) : ''; }

async function api(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const response = await fetch(url, { ...options, headers });
  const contentType = response.headers.get('content-type') || '';
  const result = contentType.includes('application/json') ? await response.json() : await response.text();
  if (!response.ok) {
    if (response.status === 401 && state.token) { signOut(false); }
    throw new Error(result.error || 'Permintaan belum berhasil. Coba lagi.');
  }
  return result;
}
function go(route) { state.menuOpen = false; location.hash = route; }
function currentPath() { return (location.hash.slice(1) || '/jobs').split('?')[0]; }
function queryFromHash() { const value = location.hash.slice(1); const index = value.indexOf('?'); return new URLSearchParams(index >= 0 ? value.slice(index + 1) : ''); }
function routeLink(route, label, iconName, active) { return `<a class="nav-item ${active ? 'active' : ''}" href="#${route}">${icon(iconName, 17)}<span>${label}</span></a>`; }

function navForRole(role) {
  if (role === 'company') return [
    { label: 'Ruang Kerja', items: [['/dashboard', 'Ringkasan', 'grid'], ['/company/jobs', 'Lowongan Saya', 'briefcase'], ['/applications', 'Daftar Pelamar', 'users']] },
    { label: 'Perusahaan', items: [['/profile', 'Profil Perusahaan', 'building']] }
  ];
  if (role === 'admin') return [
    { label: 'Admin', items: [['/dashboard', 'Ringkasan', 'grid'], ['/admin/jobs', 'Moderasi Lowongan', 'briefcase'], ['/admin/users', 'Kelola Pengguna', 'users'], ['/admin/categories', 'Kategori Pekerjaan', 'tag']] }
  ];
  return [
    { label: 'Ruang Kerja', items: [['/dashboard', 'Ringkasan', 'grid'], ['/jobs', 'Cari Lowongan', 'search'], ['/applications', 'Lamaran Saya', 'file'], ['/favorites', 'Lowongan Tersimpan', 'bookmark']] },
    { label: 'Akun', items: [['/profile', 'Profil Saya', 'user']] }
  ];
}

function logo() { return `<a class="brand" href="#/jobs" aria-label="JobConnect, beranda"><span class="brand-mark">JC</span><span>JobConnect</span></a>`; }
function topbar() {
  const searchOn = !state.user || state.user.role === 'candidate';
  return `<header class="topbar">
    ${state.user ? `<button class="icon-button menu-toggle" type="button" aria-label="Buka menu" data-menu-toggle>${icon('menu', 19)}</button>` : ''}
    ${logo()}
    ${searchOn ? `<form class="topbar-search" id="quick-search" role="search">${icon('search', 18)}<input name="q" aria-label="Cari pekerjaan" placeholder="Cari posisi atau perusahaan" value="${esc(queryFromHash().get('q') || '')}"></form>` : ''}
    <div class="topbar-end">${state.user ? `<a class="top-link" href="#${state.user.role === 'candidate' ? '/jobs' : '/dashboard'}">${state.user.role === 'candidate' ? 'Jelajahi pekerjaan' : 'Dashboard'}</a><button class="icon-button" type="button" aria-label="Keluar dari akun" title="Keluar" data-logout>${icon('logout', 18)}</button><div class="user-menu"><span class="avatar ${state.user.role === 'company' ? 'green' : state.user.role === 'admin' ? 'orange' : ''}">${esc(initials(state.user.name))}</span><span class="user-menu-name"><strong>${esc(state.user.name)}</strong><span>${state.user.role === 'candidate' ? 'Pencari kerja' : state.user.role === 'company' ? 'Perusahaan' : 'Administrator'}</span></span></div>` : `<a class="top-link" href="#/login">Masuk</a><a class="button button-primary button-small" href="#/register">Buat akun</a>`}</div>
  </header>`;
}
function sidebar() {
  if (!state.user) return '';
  const route = currentPath();
  const groups = navForRole(state.user.role);
  return `<div class="menu-backdrop ${state.menuOpen ? 'open' : ''}" data-menu-close></div><aside class="sidebar ${state.menuOpen ? 'open' : ''}" aria-label="Navigasi utama">${groups.map(group => `<div class="sidebar-label">${group.label}</div><nav class="nav-list">${group.items.map(([path, label, iconName]) => routeLink(path, label, iconName, route === path || (path === '/jobs' && route.startsWith('/jobs/')))).join('')}</nav>`).join('')}<div class="sidebar-spacer"></div>${state.user.role === 'candidate' ? `<div class="sidebar-note"><strong>Kesempatan berikutnya</strong>Simpan lowongan yang menarik, lalu lacak prosesnya dari satu tempat.</div>` : ''}<div class="sidebar-footer">JobConnect · ruang kerja karier</div></aside>`;
}
function layout(content) { return `<div class="shell">${topbar()}<div class="body-grid">${sidebar()}<main class="main" id="main-content">${content}<div class="footer-note">JobConnect · Temukan langkah berikutnya</div></main></div></div>`; }
function pageHead(eyebrow, title, subtitle, actions = '') { return `<div class="page-head"><div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="subtitle">${subtitle}</p></div>${actions ? `<div class="page-actions">${actions}</div>` : ''}</div>`; }
function stat(label, value, foot, iconName) { return `<section class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon(iconName, 17)}</span></div><div class="stat-value">${value}</div><div class="stat-foot">${foot}</div></section>`; }
function jobCard(job, favoriteIds = []) {
  const saved = favoriteIds.includes(job.id);
  return `<article class="job-card"><span class="company-mark tone-${tone(job.company)}">${esc(initials(job.company))}</span><div><h3 class="job-title"><a href="#/jobs/${job.id}">${esc(job.title)}</a></h3><div class="company-line">${esc(job.company)}</div><div class="job-meta"><span>${icon('pin', 14)}${esc(job.location)}</span><span>${icon('clock', 14)}${esc(job.type)}</span></div><div class="salary-line">${esc(job.salary || 'Gaji dibicarakan')}</div></div><div class="job-card-action"><button class="bookmark ${saved ? 'saved' : ''}" type="button" aria-label="${saved ? 'Hapus dari' : 'Simpan ke'} lowongan tersimpan" title="${saved ? 'Hapus dari tersimpan' : 'Simpan lowongan'}" data-favorite="${job.id}">${icon('bookmark', 17)}</button><span class="job-tag">${esc(job.category)}</span></div></article>`;
}
function panel(title, content, action = '') { return `<section class="panel"><div class="panel-head"><h2>${title}</h2>${action}</div>${content}</section>`; }
function emptyState(title, description, action = '') { return `<div class="empty-state"><span class="empty-icon">${icon('file', 23)}</span><h3>${title}</h3><p>${description}</p>${action}</div>`; }
function publicPage(content) { return `<div class="shell">${topbar()}<main class="main" style="grid-column:1;max-width:1240px;min-height:calc(100vh - 72px);margin:auto">${content}<div class="footer-note">JobConnect · Temukan langkah berikutnya</div></main></div>`; }

function loginPage(register = false) {
  return `<div class="auth-page"><aside class="auth-side">${logo()}<div class="auth-copy"><p class="eyebrow" style="color:#9fc7e8">Ruang untuk tumbuh</p><h1>Temukan pekerjaan yang terasa tepat.</h1><p>Jelajahi kesempatan, kirim lamaran, dan ikuti kabarnya dengan lebih mudah.</p></div><div class="auth-bottom">JobConnect · Portal karier untuk semua pihak</div></aside><main class="auth-main"><section class="auth-card"><a class="brand" href="#/jobs">${logo().replace('<a class="brand" href="#/jobs" aria-label="JobConnect, beranda">','').replace('</a>','')}</a><h2>${register ? 'Buat akun JobConnect' : 'Selamat datang kembali'}</h2><p class="subtitle">${register ? 'Pilih jenis akun dan mulai gunakan JobConnect.' : 'Masuk untuk melanjutkan perjalanan karier Anda.'}</p><form class="auth-form" id="auth-form" data-register="${register}">${register ? `<div class="field"><label for="name">${'Nama lengkap / perusahaan'}</label><input id="name" name="name" autocomplete="name" required placeholder="Nama Anda"></div>` : ''}<div class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required placeholder="nama@email.com"></div><div class="field"><label for="password">Kata sandi</label><input id="password" name="password" type="password" minlength="6" autocomplete="${register ? 'new-password' : 'current-password'}" required placeholder="${register ? 'Minimal 6 karakter' : 'Masukkan kata sandi'}"></div>${register ? `<div class="field"><label for="role">Saya mendaftar sebagai</label><select id="role" name="role"><option value="candidate">Pencari kerja</option><option value="company">Perusahaan</option></select></div>` : ''}<button class="button button-primary" type="submit">${register ? 'Daftar sekarang' : 'Masuk ke akun'}${icon('arrow', 16)}</button></form><p class="auth-switch">${register ? 'Sudah memiliki akun?' : 'Belum memiliki akun?'} <button type="button" data-auth-switch="${register ? 'login' : 'register'}">${register ? 'Masuk' : 'Daftar'}</button></p>${!register ? `<div class="demo-access"><strong>Coba akun demo</strong><div class="demo-buttons"><button type="button" data-demo="candidate">Pencari kerja</button><button type="button" data-demo="company">Perusahaan</button><button type="button" data-demo="admin">Admin</button></div></div>` : `<div class="notice">${icon('shield', 16)}<span>Informasi akun demo digunakan hanya untuk mencoba alur aplikasi di perangkat ini.</span></div>`}</section></main></div>`;
}

function greetingName() { return (state.user?.name || '').split(' ')[0] || 'kembali'; }
async function candidateDashboard() {
  const [stats, jobs, apps, favorites] = await Promise.all([api('/api/dashboard'), api('/api/jobs'), api('/api/applications'), api('/api/favorites')]);
  const first = new Date().getHours() < 11 ? 'Selamat pagi' : new Date().getHours() < 15 ? 'Selamat siang' : 'Selamat sore';
  const recent = stats.recentApplications?.length ? `<div class="simple-list">${stats.recentApplications.slice(0, 4).map(a => `<div class="simple-row"><span class="avatar">${esc(initials(a.job.company))}</span><div class="simple-row-copy"><strong>${esc(a.job.title)}</strong><span>${esc(a.job.company)} · ${fmtDate(a.createdAt)}</span></div>${statusPill(a.status)}</div>`).join('')}</div>` : emptyState('Belum ada lamaran', 'Saat Anda melamar pekerjaan, perkembangannya akan muncul di sini.', `<a class="text-link" href="#/jobs">Lihat lowongan ${icon('arrow', 14)}</a>`);
  const profile = state.profile || {};
  const completion = Math.min(100, (profile.headline ? 25 : 0) + (profile.location ? 20 : 0) + (profile.about ? 30 : 0) + (profile.skills ? 25 : 0));
  return `${pageHead('Ringkasan pencari kerja', `${first}, ${esc(greetingName())}`, 'Satu tempat untuk menemukan peluang dan melihat kabar lamaran Anda.', `<a class="button button-primary" href="#/jobs">${icon('search', 16)} Cari pekerjaan</a>`)}<div class="grid grid-stats">${stat('Lowongan tersedia', jobs.length, 'Kesempatan untuk Anda jelajahi', 'briefcase')}${stat('Lamaran terkirim', stats.applications, 'Semua pengajuan Anda', 'file')}${stat('Sedang diproses', stats.pending, 'Menunggu kabar perusahaan', 'clock')}${stat('Tersimpan', favorites.length, 'Lowongan yang ingin dilihat lagi', 'bookmark')}</div><div class="content-columns"><div class="grid">${panel('Pilihan untuk Anda', `<div class="job-list">${jobs.slice(0, 4).map(j => jobCard(j, favorites.map(f => f.id))).join('')}</div>`, `<a class="text-link" href="#/jobs">Lihat semua ${icon('arrow', 14)}</a>`)}${panel('Lamaran terbaru', `<div class="panel-body">${recent}</div>`, `<a class="text-link" href="#/applications">Lihat semua</a>`)}</div><div class="grid"><section class="panel"><div class="panel-head"><h2>Profil Anda</h2></div><div class="panel-body"><div class="profile-prompt"><div class="profile-score"><strong>Profil ${completion}% lengkap</strong><span>${completion}%</span></div><div class="mini-progress"><span style="width:${completion}%"></span></div><p style="margin-top:12px">${completion < 100 ? 'Profil yang terisi membantu perusahaan mengenal pengalaman Anda.' : 'Profil Anda siap membantu perusahaan mengenal Anda.'}</p><a class="button button-secondary button-small" href="#/profile">${completion < 100 ? 'Lengkapi profil' : 'Perbarui profil'}</a></div></div></section>${panel('Perjalanan Anda', `<div class="panel-body"><div class="timeline"><div class="timeline-item"><div class="timeline-track"><span class="timeline-dot"></span><span class="timeline-line"></span></div><div class="timeline-copy"><strong>Jelajahi lowongan</strong><span>Temukan posisi yang sesuai dengan rencana Anda.</span></div></div><div class="timeline-item"><div class="timeline-track"><span class="timeline-dot"></span><span class="timeline-line"></span></div><div class="timeline-copy"><strong>Kirim lamaran</strong><span>Lampirkan CV dan sampaikan minat Anda.</span></div></div><div class="timeline-item"><div class="timeline-track"><span class="timeline-dot"></span><span class="timeline-line"></span></div><div class="timeline-copy"><strong>Pantau status</strong><span>Periksa pembaruan dari perusahaan.</span></div></div></div></div>`)}</div></div>`;
}

async function jobsPage() {
  const query = queryFromHash();
  const search = new URLSearchParams();
  for (const key of ['q', 'category', 'location', 'type']) if (query.get(key)) search.set(key, query.get(key));
  const [jobs, cats, favorites] = await Promise.all([api(`/api/jobs?${search}`), api('/api/categories'), state.user?.role === 'candidate' ? api('/api/favorites') : Promise.resolve([])]);
  const isPublic = !state.user;
  return `${pageHead(isPublic ? 'Peluang kerja' : 'Jelajahi peluang', isPublic ? 'Pekerjaan yang membawa Anda ke depan.' : 'Temukan ruang untuk langkah berikutnya.', 'Cari pekerjaan berdasarkan posisi, bidang, lokasi, dan jenis kerja.', isPublic ? `<a class="button button-primary" href="#/register">Buat akun pencari kerja ${icon('arrow', 15)}</a>` : '')}<form class="filter-panel" id="job-filters"><div class="field filter-field"><label for="filter-q">Posisi atau perusahaan</label><input id="filter-q" name="q" placeholder="Contoh: desainer, Nusa Data" value="${esc(query.get('q') || '')}"></div><div class="field filter-field"><label for="filter-category">Bidang pekerjaan</label><select id="filter-category" name="category"><option value="">Semua bidang</option>${cats.map(c => `<option ${query.get('category') === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div><div class="field filter-field"><label for="filter-location">Lokasi</label><input id="filter-location" name="location" placeholder="Kota atau wilayah" value="${esc(query.get('location') || '')}"></div><div class="field filter-field"><label for="filter-type">Jenis kerja</label><select id="filter-type" name="type"><option value="">Semua jenis</option>${['Full-time', 'Hybrid', 'Remote', 'On-site'].map(t => `<option ${query.get('type') === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div><button class="button button-primary" type="submit">${icon('search', 16)} Cari</button></form><div class="content-columns"><div>${panel(`${jobs.length} lowongan ditemukan`, jobs.length ? `<div class="job-list">${jobs.map(j => jobCard(j, favorites.map(f => f.id))).join('')}</div>` : emptyState('Belum ada hasil yang cocok', 'Coba kata kunci lain atau hapus sebagian filter untuk melihat lebih banyak lowongan.'), '')}</div><aside class="panel"><div class="panel-head"><h2>Tips pencarian</h2></div><div class="panel-body"><div class="simple-list"><div class="simple-row"><span class="stat-icon">${icon('search', 16)}</span><div class="simple-row-copy"><strong>Gunakan kata kunci posisi</strong><span>Misalnya: analis data atau desainer produk.</span></div></div><div class="simple-row"><span class="stat-icon">${icon('pin', 16)}</span><div class="simple-row-copy"><strong>Perluas lokasi</strong><span>Tambahkan opsi remote atau kota terdekat.</span></div></div><div class="simple-row"><span class="stat-icon">${icon('bookmark', 16)}</span><div class="simple-row-copy"><strong>Simpan kesempatan</strong><span>Bandingkan lowongan yang ingin Anda pertimbangkan.</span></div></div></div></div></aside></div>${isPublic ? `<p class="footer-note">Masuk atau buat akun untuk menyimpan lowongan dan mengirim lamaran.</p>` : ''}`;
}

async function jobDetail(id) {
  const job = await api(`/api/jobs/${id}`);
  const actions = state.user?.role === 'candidate' ? `<button class="button button-primary" data-apply="${job.id}">Kirim lamaran</button>` : state.user ? '' : `<a class="button button-primary" href="#/login">Masuk untuk melamar</a>`;
  return `<p class="eyebrow"><a href="#/jobs">Cari lowongan</a> / Detail pekerjaan</p><div class="detail-layout"><section class="panel"><div class="panel-body"><div class="detail-title-row"><span class="company-mark tone-${tone(job.company)}">${esc(initials(job.company))}</span><div><h1>${esc(job.title)}</h1><p class="subtitle">${esc(job.company)} · ${esc(job.location)}</p></div></div><div class="job-meta" style="margin-top:17px"><span>${icon('clock', 14)}${esc(job.type)}</span><span>${icon('tag', 14)}${esc(job.category)}</span></div></div><div class="detail-section"><h2>Tentang peran ini</h2><p>${esc(job.description)}</p></div><div class="detail-section"><h2>Kualifikasi yang dicari</h2><p>${esc(job.requirements || 'Informasi kualifikasi dapat ditanyakan langsung kepada perusahaan.')}</p></div><div class="detail-section"><h2>Tentang perusahaan</h2><p>${esc(job.company)} membuka ruang bagi orang-orang yang ingin berkontribusi dan berkembang bersama.</p></div></section><aside class="panel detail-aside"><p class="eyebrow">Ringkasan lowongan</p><dl><div><dt>Rentang gaji</dt><dd>${esc(job.salary)}</dd></div><div><dt>Lokasi</dt><dd>${esc(job.location)}</dd></div><div><dt>Jenis kerja</dt><dd>${esc(job.type)}</dd></div><div><dt>Dipublikasikan</dt><dd>${fmtDate(job.createdAt)}</dd></div></dl>${actions}${state.user?.role === 'candidate' ? `<button class="button button-secondary" data-favorite="${job.id}">${icon('bookmark', 16)} Simpan lowongan</button>` : ''}</aside></div>`;
}

async function applicationPage() {
  const list = await api('/api/applications');
  const company = state.user.role === 'company';
  const rows = list.map(a => `<tr>
    <td><div class="main-cell">${esc(company ? a.candidate.name : a.job.title)}</div><div class="sub-cell">${esc(company ? a.candidate.email : a.job.location)}</div></td>
    <td><div class="main-cell">${esc(company ? a.job.title : a.job.company)}</div>${company && a.resumeName ? `<div class="sub-cell"><a class="text-link" href="/api/resumes/${encodeURIComponent(a.resumeName)}" target="_blank" rel="noopener">Unduh CV</a></div>` : ''}</td>
    <td>${fmtDate(a.createdAt)}</td>
    <td>${company ? `<select class="status-select" aria-label="Ubah status lamaran" data-status="${a.id}"><option value="pending" ${a.status === 'pending' ? 'selected' : ''}>Menunggu</option><option value="processing" ${a.status === 'processing' ? 'selected' : ''}>Diproses</option><option value="accepted" ${a.status === 'accepted' ? 'selected' : ''}>Diterima</option><option value="rejected" ${a.status === 'rejected' ? 'selected' : ''}>Ditolak</option></select>` : statusPill(a.status)}</td>
    <td>${!company && a.resumeName ? `<a class="button button-secondary button-small" href="/api/resumes/${encodeURIComponent(a.resumeName)}" target="_blank" rel="noopener">${icon('file', 14)} CV</a>` : company ? `<button class="button button-secondary button-small" data-view-app="${a.id}">Lihat lamaran</button>` : '<span class="sub-cell">Status diperbarui perusahaan</span>'}</td>
  </tr>`).join('');
  const empty = emptyState(company ? 'Belum ada pelamar' : 'Belum ada lamaran', company ? 'Lamaran dari pencari kerja akan muncul di sini.' : 'Lowongan yang Anda lamar akan tersimpan di halaman ini.', company ? '' : `<a class="button button-primary" href="#/jobs">${icon('search', 16)} Cari pekerjaan</a>`);
  const content = list.length ? `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>${company ? 'Kandidat' : 'Posisi'}</th><th>${company ? 'Lowongan' : 'Perusahaan'}</th><th>Tanggal</th><th>Status</th><th>Tindakan</th></tr></thead><tbody>${rows}</tbody></table></div>` : empty;
  const title = company ? `${list.length} lamaran masuk` : `${list.length} lamaran terkirim`;
  const notice = company ? `<div class="notice" style="margin-top:14px">${icon('alert', 16)}<span>Status yang Anda ubah akan langsung tampil pada akun pencari kerja.</span></div>` : '';
  return `${pageHead(company ? 'Talenta' : 'Perjalanan karier', company ? 'Daftar pelamar' : 'Lamaran saya', company ? 'Tinjau kandidat dan perbarui status seleksi untuk lowongan Anda.' : 'Semua pengajuan pekerjaan Anda, dari terkirim hingga mendapat keputusan.')}${panel(title, content)}${notice}`;
}

async function favoritesPage() {
  const jobs = await api('/api/favorites');
  const content = jobs.length ? `<div class="job-list">${jobs.map(j => jobCard(j, jobs.map(x => x.id))).join('')}</div>` : emptyState('Belum ada lowongan tersimpan', 'Simpan pekerjaan yang menarik dari halaman pencarian.', `<a class="button button-primary" href="#/jobs">${icon('search', 16)} Jelajahi lowongan</a>`);
  return `${pageHead('Daftar tersimpan', 'Lowongan yang Anda pertimbangkan.', 'Kesempatan yang Anda simpan agar mudah dibandingkan nanti.')}${panel(`${jobs.length} lowongan tersimpan`, content)}`;
}

async function profilePage() {
  const profile = state.profile || {};
  const company = state.user.role === 'company';
  const fields = company ? `<div class="field"><label for="companyName">Nama perusahaan</label><input id="companyName" name="companyName" value="${esc(profile.companyName || state.user.name)}" required></div><div class="field"><label for="industry">Bidang usaha</label><input id="industry" name="industry" value="${esc(profile.industry || '')}" placeholder="Contoh: teknologi"></div><div class="field"><label for="address">Lokasi perusahaan</label><input id="address" name="address" value="${esc(profile.address || '')}" placeholder="Kota atau wilayah"></div><div class="field full"><label for="description">Tentang perusahaan</label><textarea id="description" name="description" placeholder="Ceritakan perusahaan dan lingkungan kerjanya">${esc(profile.description || '')}</textarea></div>` : `<div class="field"><label for="fullName">Nama lengkap</label><input id="fullName" name="fullName" value="${esc(profile.fullName || state.user.name)}" required></div><div class="field"><label for="phone">Nomor telepon</label><input id="phone" name="phone" value="${esc(profile.phone || state.user.phone || '')}" placeholder="Nomor yang bisa dihubungi"></div><div class="field"><label for="headline">Judul profil</label><input id="headline" name="headline" value="${esc(profile.headline || '')}" placeholder="Contoh: Frontend developer"></div><div class="field"><label for="location">Lokasi</label><input id="location" name="location" value="${esc(profile.location || '')}" placeholder="Kota atau wilayah"></div><div class="field full"><label for="about">Tentang saya</label><textarea id="about" name="about" placeholder="Ceritakan pengalaman atau arah karier Anda">${esc(profile.about || '')}</textarea></div><div class="field full"><label for="skills">Keahlian</label><input id="skills" name="skills" value="${esc(profile.skills || '')}" placeholder="Pisahkan dengan koma"></div>`;
  return `${pageHead(company ? 'Akun perusahaan' : 'Akun pencari kerja', company ? 'Profil perusahaan' : 'Profil saya', 'Informasi ini membantu pihak lain memahami siapa Anda.')}${panel('Informasi profil', `<form id="profile-form"><div class="form-section"><div class="form-section-title"><h3>${company ? 'Identitas perusahaan' : 'Tentang diri Anda'}</h3><p>Perbarui informasi yang tampil di JobConnect.</p></div><div class="form-grid">${fields}</div></div><div class="form-section" style="display:flex;justify-content:flex-end"><button class="button button-primary" type="submit">Simpan perubahan</button></div></form>`)}`;
}

async function companyDashboard() {
  const stats = await api('/api/dashboard');
  const jobs = await api('/api/jobs');
  const list = stats.recentApplications || [];
  return `${pageHead('Ruang perusahaan', `Halo, ${esc(greetingName())}.`, 'Kelola lowongan dan lanjutkan proses seleksi kandidat.', `<a class="button button-primary" href="#/company/jobs/new">${icon('plus', 16)} Buat lowongan</a>`)}<div class="grid grid-stats">${stat('Semua lowongan', stats.jobs, 'Termasuk yang menunggu persetujuan', 'briefcase')}${stat('Lowongan tayang', stats.activeJobs, 'Terlihat oleh pencari kerja', 'chart')}${stat('Lamaran masuk', stats.applications, 'Dari seluruh lowongan Anda', 'users')}${stat('Perlu ditinjau', stats.newApplications, 'Lamaran berstatus menunggu', 'clock')}</div><div class="content-columns"><div class="grid">${panel('Lowongan perusahaan', jobs.length ? `<div class="job-list">${jobs.filter(j => j.companyId === state.user.id).slice(0, 4).map(j => `<div class="job-card"><span class="company-mark tone-${tone(j.company)}">${esc(initials(j.company))}</span><div><h3 class="job-title"><a href="#/jobs/${j.id}">${esc(j.title)}</a></h3><div class="company-line">${esc(j.location)} · ${esc(j.type)}</div><div class="job-meta"><span>${fmtDate(j.createdAt)}</span>${statusPill(j.status)}</div></div><a class="text-link" href="#/company/jobs">Kelola</a></div>`).join('')}</div>` : emptyState('Belum ada lowongan', 'Tambahkan posisi yang sedang dibuka oleh perusahaan Anda.', `<a class="button button-primary" href="#/company/jobs/new">${icon('plus', 16)} Buat lowongan</a>`), `<a class="text-link" href="#/company/jobs">Semua lowongan</a>`)}${panel('Lamaran terbaru', list.length ? `<div class="panel-body"><div class="simple-list">${list.map(a => `<div class="simple-row"><span class="avatar green">${esc(initials(a.candidate.name))}</span><div class="simple-row-copy"><strong>${esc(a.candidate.name)}</strong><span>${esc(a.job.title)} · ${fmtDate(a.createdAt)}</span></div>${statusPill(a.status)}</div>`).join('')}</div></div>` : emptyState('Belum ada lamaran masuk', 'Kandidat yang mengirim lamaran akan ditampilkan di sini.'), `<a class="text-link" href="#/applications">Lihat semua</a>`)}</div><aside class="grid">${panel('Yang perlu dilakukan', `<div class="panel-body"><div class="timeline"><div class="timeline-item"><div class="timeline-track"><span class="timeline-dot"></span><span class="timeline-line"></span></div><div class="timeline-copy"><strong>Tinjau lamaran</strong><span>Periksa berkas dan ubah status seleksi.</span></div></div><div class="timeline-item"><div class="timeline-track"><span class="timeline-dot"></span><span class="timeline-line"></span></div><div class="timeline-copy"><strong>Perbarui lowongan</strong><span>Tutup posisi yang sudah terisi.</span></div></div></div><a class="button button-secondary button-small" href="#/applications">Buka daftar pelamar</a></div>`)}<div class="notice">${icon('shield', 16)}<span>Lowongan baru akan ditinjau admin sebelum tampil untuk pencari kerja.</span></div></aside></div>`;
}

async function companyJobsPage() {
  const jobs = await api('/api/jobs');
  const mine = jobs.filter(j => j.companyId === state.user.id);
  const rows = mine.map(j => `<tr><td><div class="main-cell"><a href="#/jobs/${j.id}">${esc(j.title)}</a></div><div class="sub-cell">${esc(j.category)} · ${esc(j.type)}</div></td><td>${esc(j.location)}</td><td>${fmtDate(j.createdAt)}</td><td>${statusPill(j.status)}</td><td><div class="table-actions"><a class="button button-secondary button-small" href="#/company/jobs/${j.id}/edit">Edit</a>${j.status === 'published' ? `<button class="button button-secondary button-small" data-close-job="${j.id}">Tutup</button>` : ''}</div></td></tr>`).join('');
  const content = mine.length ? `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Posisi</th><th>Lokasi</th><th>Dibuat</th><th>Status</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : emptyState('Belum ada lowongan aktif', 'Buat lowongan pertama agar pencari kerja dapat mengenal peran yang dibuka.', `<a class="button button-primary" href="#/company/jobs/new">${icon('plus', 16)} Buat lowongan</a>`);
  return `${pageHead('Ruang perusahaan', 'Kelola lowongan', 'Buat posisi baru, pantau persetujuan, atau tutup lowongan.', `<a class="button button-primary" href="#/company/jobs/new">${icon('plus', 16)} Tambah lowongan</a>`)}${panel(`${mine.length} lowongan`, content)}`;
}

async function jobFormPage(editId = '') {
  const cats = await api('/api/categories');
  const all = editId ? await api('/api/jobs') : [];
  const job = all.find(item => item.id === Number(editId) && item.companyId === state.user.id);
  if (editId && !job) throw new Error('Lowongan tidak ditemukan atau bukan milik akun Anda.');
  const value = key => esc(job?.[key] ?? '');
  const categoryOptions = cats.map(c => `<option ${job?.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('');
  const typeOptions = ['Full-time', 'Hybrid', 'Remote', 'On-site', 'Contract'].map(t => `<option ${job?.type === t ? 'selected' : ''}>${t}</option>`).join('');
  const title = editId ? 'Ubah lowongan' : 'Buat lowongan baru';
  const submit = editId ? 'Simpan perubahan' : 'Kirim untuk ditinjau';
  const notice = editId ? 'Perubahan lowongan yang sudah tayang langsung terlihat oleh pencari kerja.' : 'Lowongan baru berstatus menunggu sampai admin menyetujuinya.';
  return `${pageHead('Ruang perusahaan', title, 'Berikan gambaran yang jelas agar kandidat tahu apakah posisi ini tepat untuk mereka.', `<a class="button button-secondary" href="#/company/jobs">Kembali ke lowongan</a>`)}${panel('Informasi pekerjaan', `<form id="job-form" data-edit-id="${esc(editId)}"><div class="form-section"><div class="form-grid"><div class="field"><label for="title">Nama posisi</label><input id="title" name="title" required placeholder="Contoh: Product Designer" value="${value('title')}"></div><div class="field"><label for="category">Bidang pekerjaan</label><select id="category" name="category">${categoryOptions}</select></div><div class="field"><label for="location">Lokasi kerja</label><input id="location" name="location" required placeholder="Kota atau wilayah" value="${value('location')}"></div><div class="field"><label for="type">Jenis kerja</label><select id="type" name="type">${typeOptions}</select></div><div class="field"><label for="salaryMin">Gaji minimum (Rp/bulan)</label><input id="salaryMin" name="salaryMin" type="number" min="0" step="500000" placeholder="Contoh: 8000000" value="${value('salaryMin')}"></div><div class="field"><label for="salaryMax">Gaji maksimum (Rp/bulan)</label><input id="salaryMax" name="salaryMax" type="number" min="0" step="500000" placeholder="Contoh: 12000000" value="${value('salaryMax')}"></div><div class="field full"><label for="description">Tentang peran</label><textarea id="description" name="description" required placeholder="Tanggung jawab utama dan gambaran sehari-hari">${value('description')}</textarea></div><div class="field full"><label for="requirements">Kualifikasi</label><textarea id="requirements" name="requirements" placeholder="Keahlian atau pengalaman yang dibutuhkan">${value('requirements')}</textarea></div></div></div><div class="form-section"><div class="notice">${icon('alert', 16)}<span>${notice}</span></div></div><div class="form-section" style="display:flex;justify-content:flex-end;gap:9px"><a class="button button-secondary" href="#/company/jobs">Batal</a><button class="button button-primary" type="submit">${submit}</button></div></form>`)}`;
}

async function adminDashboard() {
  const stats = await api('/api/dashboard');
  const all = await api('/api/jobs');
  const pending = all.filter(j => j.status === 'pending');
  return `${pageHead('Administrasi JobConnect', 'Ringkasan sistem', 'Pantau pengguna, lowongan, dan lamaran yang berjalan.', `<a class="button button-secondary" href="#/admin/jobs">Tinjau lowongan</a>`)}<div class="grid grid-stats">${stat('Pengguna terdaftar', stats.users, 'Semua jenis akun', 'users')}${stat('Lowongan tersimpan', stats.jobs, 'Seluruh status', 'briefcase')}${stat('Lowongan tayang', stats.published, 'Dapat ditemukan pencari kerja', 'chart')}${stat('Menunggu moderasi', stats.pendingJobs, 'Perlu keputusan admin', 'clock')}</div><div class="content-columns"><div class="grid">${panel('Perlu ditinjau', pending.length ? `<div class="job-list">${pending.map(j => `<div class="job-card"><span class="company-mark">${esc(initials(j.company))}</span><div><h3 class="job-title">${esc(j.title)}</h3><div class="company-line">${esc(j.company)} · ${esc(j.location)}</div><div class="job-meta"><span>${esc(j.category)}</span><span>${fmtDate(j.createdAt)}</span></div></div><div class="job-card-action"><button class="button button-primary button-small" data-review="approve:${j.id}">Setujui</button><button class="button button-secondary button-small" data-review="reject:${j.id}">Tolak</button></div></div>`).join('')}</div>` : emptyState('Semua lowongan sudah ditinjau', 'Lowongan baru yang diajukan perusahaan akan muncul di sini.'), `<a class="text-link" href="#/admin/jobs">Semua lowongan</a>`)}${panel('Akses cepat', `<div class="panel-body" style="display:flex;gap:9px;flex-wrap:wrap"><a class="button button-secondary button-small" href="#/admin/users">${icon('users', 15)} Kelola pengguna</a><a class="button button-secondary button-small" href="#/admin/categories">${icon('tag', 15)} Kelola kategori</a></div>`)}</div><aside class="grid">${panel('Alur moderasi', `<div class="panel-body"><div class="timeline"><div class="timeline-item"><div class="timeline-track"><span class="timeline-dot"></span><span class="timeline-line"></span></div><div class="timeline-copy"><strong>Perusahaan mengirim posisi</strong><span>Lowongan baru masuk dengan status menunggu.</span></div></div><div class="timeline-item"><div class="timeline-track"><span class="timeline-dot"></span><span class="timeline-line"></span></div><div class="timeline-copy"><strong>Admin meninjau isi</strong><span>Setujui lowongan yang memenuhi ketentuan.</span></div></div><div class="timeline-item"><div class="timeline-track"><span class="timeline-dot"></span><span class="timeline-line"></span></div><div class="timeline-copy"><strong>Kandidat dapat menemukan</strong><span>Posisi yang disetujui tampil pada pencarian.</span></div></div></div></div>`)}</aside></div>`;
}

async function adminJobsPage() {
  const jobs = await api('/api/jobs');
  const rows = jobs.map(j => `<tr><td><div class="main-cell">${esc(j.title)}</div><div class="sub-cell">${esc(j.location)} · ${esc(j.type)}</div></td><td>${esc(j.company)}</td><td>${esc(j.category)}</td><td>${fmtDate(j.createdAt)}</td><td>${statusPill(j.status)}</td><td>${j.status === 'pending' ? `<div class="table-actions"><button class="button button-primary button-small" data-review="approve:${j.id}">Setujui</button><button class="button button-secondary button-small" data-review="reject:${j.id}">Tolak</button></div>` : '—'}</td></tr>`).join('');
  const content = jobs.length ? `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Posisi</th><th>Perusahaan</th><th>Kategori</th><th>Tanggal</th><th>Status</th><th>Keputusan</th></tr></thead><tbody>${rows}</tbody></table></div>` : emptyState('Belum ada lowongan', 'Lowongan dari perusahaan akan tercatat di sini.');
  return `${pageHead('Administrasi', 'Moderasi lowongan', 'Periksa informasi posisi sebelum menampilkannya kepada pencari kerja.')}${panel(`${jobs.length} lowongan`, content)}`;
}
async function adminUsersPage() {
  const users = await api('/api/admin/users');
  const rows = users.map(u => `<tr><td><div class="main-cell">${esc(u.name)}</div></td><td>${esc(u.email)}</td><td>${u.role === 'admin' ? 'Administrator' : u.role === 'company' ? 'Perusahaan' : 'Pencari kerja'}</td><td>${fmtDate(u.createdAt)}</td><td>${u.id === state.user.id ? '<span class="sub-cell">Akun Anda</span>' : `<button class="button button-secondary button-small" data-delete-user="${u.id}">Hapus</button>`}</td></tr>`).join('');
  return `${pageHead('Administrasi', 'Pengguna terdaftar', 'Data akun pencari kerja, perusahaan, dan admin.')}${panel(`${users.length} akun`, `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Nama</th><th>Email</th><th>Jenis akun</th><th>Bergabung</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`)}`;
}
async function adminCategoriesPage() {
  const cats = await api('/api/admin/categories');
  return `${pageHead('Administrasi', 'Kategori pekerjaan', 'Kelompok bidang yang digunakan untuk menyaring lowongan.')}${panel(`${cats.length} kategori`, `<form id="category-form" class="filter-panel" style="margin:16px"><div class="field filter-field"><label for="category-name">Tambah kategori</label><input id="category-name" name="name" required placeholder="Nama bidang pekerjaan"></div><button class="button button-primary" type="submit">${icon('plus', 16)} Tambahkan</button></form><div class="data-table-wrap"><table class="data-table"><thead><tr><th>Nama kategori</th><th></th></tr></thead><tbody>${cats.map((c, i) => `<tr><td><div class="main-cell">${esc(c)}</div></td><td style="text-align:right"><button class="button button-secondary button-small" data-delete-category="${i}">Hapus</button></td></tr>`).join('')}</tbody></table></div>`)}`;
}

async function renderRoute() {
  const path = currentPath();
  if (path === '/login') { app.innerHTML = loginPage(false); bind(); return; }
  if (path === '/register') { app.innerHTML = loginPage(true); bind(); return; }
  let content;
  try {
    if (!state.user) {
      content = path.startsWith('/jobs/') ? await jobDetail(path.split('/')[2]) : await jobsPage();
      app.innerHTML = publicPage(content);
    } else if (state.user.role === 'candidate') {
      if (path === '/dashboard') content = await candidateDashboard();
      else if (path === '/applications') content = await applicationPage();
      else if (path === '/favorites') content = await favoritesPage();
      else if (path === '/profile') content = await profilePage();
      else if (path.startsWith('/jobs/')) content = await jobDetail(path.split('/')[2]);
      else content = await jobsPage();
      app.innerHTML = layout(content);
    } else if (state.user.role === 'company') {
      if (path === '/dashboard') content = await companyDashboard();
      else if (path === '/company/jobs') content = await companyJobsPage();
      else if (path === '/company/jobs/new') content = await jobFormPage();
      else if (/^\/company\/jobs\/\d+\/edit$/.test(path)) content = await jobFormPage(path.split('/')[3]);
      else if (path === '/applications') content = await applicationPage();
      else if (path === '/profile') content = await profilePage();
      else if (path.startsWith('/jobs/')) content = await jobDetail(path.split('/')[2]);
      else content = await companyDashboard();
      app.innerHTML = layout(content);
    } else {
      if (path === '/admin/jobs') content = await adminJobsPage();
      else if (path === '/admin/users') content = await adminUsersPage();
      else if (path === '/admin/categories') content = await adminCategoriesPage();
      else content = await adminDashboard();
      app.innerHTML = layout(content);
    }
  } catch (error) {
    content = `${pageHead('Ada kendala', 'Halaman belum dapat dimuat.', 'Periksa koneksi aplikasi lalu coba lagi.', `<button class="button button-primary" data-retry>Ulangi</button>`)}<div class="notice">${icon('alert', 16)}<span>${esc(error.message)}</span></div>`;
    app.innerHTML = state.user ? layout(content) : publicPage(content);
  }
  bind();
}

function toast(message, error = false) {
  const el = document.createElement('div'); el.className = `toast ${error ? 'error' : ''}`; el.innerHTML = `${icon(error ? 'alert' : 'check', 17)}<span>${esc(message)}</span>`;
  toastRoot.appendChild(el); setTimeout(() => el.remove(), 3700);
}
function openModal(title, subtitle, body, footer = '') {
  modalRoot.innerHTML = `<div class="modal-backdrop" data-modal-close><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><div><h2 id="modal-title">${title}</h2><p>${subtitle}</p></div><button class="icon-button" type="button" aria-label="Tutup" data-modal-close>${icon('close', 18)}</button></div><div class="modal-body">${body}</div>${footer ? `<div class="modal-foot">${footer}</div>` : ''}</section></div>`;
  modalRoot.querySelector('.modal').addEventListener('click', event => event.stopPropagation());
  modalRoot.querySelector('[data-modal-close]')?.focus();
}
function closeModal() { modalRoot.innerHTML = ''; }
async function signOut(shouldRender = true) {
  const oldToken = state.token;
  state.token = ''; state.user = null; state.profile = null; localStorage.removeItem('jc-token');
  if (oldToken) { try { await fetch('/api/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${oldToken}` } }); } catch {} }
  if (shouldRender) { go('/jobs'); toast('Anda telah keluar dari akun.'); }
}
async function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader(); reader.onload = () => resolve({ name: file.name, data: reader.result }); reader.onerror = () => reject(new Error('Berkas tidak dapat dibaca.')); reader.readAsDataURL(file);
  });
}

function bind() {
  document.querySelectorAll('a[href^="/api/resumes/"]').forEach(el => el.onclick = async event => {
    event.preventDefault();
    try {
      const response = await fetch(el.getAttribute('href'), { headers: { Authorization: `Bearer ${state.token}` } });
      if (!response.ok) { const result = await response.json(); throw new Error(result.error || 'CV tidak dapat diunduh.'); }
      const blob = await response.blob(); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = el.getAttribute('href').split('/').pop(); link.click(); URL.revokeObjectURL(link.href);
    } catch (error) { toast(error.message, true); }
  });
  document.querySelectorAll('[data-menu-toggle]').forEach(el => el.onclick = () => { state.menuOpen = !state.menuOpen; document.querySelector('.sidebar')?.classList.toggle('open', state.menuOpen); document.querySelector('.menu-backdrop')?.classList.toggle('open', state.menuOpen); });
  document.querySelectorAll('[data-menu-close]').forEach(el => el.onclick = () => { state.menuOpen = false; document.querySelector('.sidebar')?.classList.remove('open'); document.querySelector('.menu-backdrop')?.classList.remove('open'); });
  document.querySelectorAll('[data-logout]').forEach(el => el.onclick = () => signOut());
  document.querySelectorAll('[data-auth-switch]').forEach(el => el.onclick = () => go(`/${el.dataset.authSwitch}`));
  document.querySelectorAll('[data-retry]').forEach(el => el.onclick = () => renderRoute());
  document.querySelectorAll('[data-demo]').forEach(el => el.onclick = async () => {
    const demo = { candidate: ['alya@jobconnect.test', 'kerja123'], company: ['hr@ruangkarya.test', 'kerja123'], admin: ['admin@jobconnect.test', 'admin123'] }[el.dataset.demo];
    document.querySelector('#email').value = demo[0]; document.querySelector('#password').value = demo[1];
    document.querySelector('#auth-form').requestSubmit();
  });
  document.querySelector('#quick-search')?.addEventListener('submit', event => { event.preventDefault(); const q = new FormData(event.currentTarget).get('q'); go(`/jobs${q ? `?q=${encodeURIComponent(q)}` : ''}`); });
  document.querySelector('#job-filters')?.addEventListener('submit', event => { event.preventDefault(); const data = new FormData(event.currentTarget); const q = new URLSearchParams(); for (const k of ['q', 'category', 'location', 'type']) if (data.get(k)) q.set(k, data.get(k)); go(`/jobs${q.size ? `?${q}` : ''}`); });
  document.querySelector('#auth-form')?.addEventListener('submit', async event => {
    event.preventDefault(); const form = event.currentTarget; const data = Object.fromEntries(new FormData(form)); const isRegister = form.dataset.register === 'true';
    const submit = form.querySelector('button[type=submit]'); submit.disabled = true;
    try {
      const result = await api(`/api/auth/${isRegister ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify(data) });
      state.token = result.token; localStorage.setItem('jc-token', state.token); state.user = result.user;
      const me = await api('/api/me'); state.profile = me.profile;
      toast(isRegister ? 'Akun berhasil dibuat.' : `Selamat datang, ${result.user.name}.`);
      go('/dashboard');
    } catch (error) { toast(error.message, true); submit.disabled = false; }
  });
  document.querySelectorAll('[data-favorite]').forEach(el => el.onclick = async () => {
    if (!state.user) { go('/login'); return; }
    if (state.user.role !== 'candidate') { toast('Fitur simpan tersedia untuk pencari kerja.', true); return; }
    try {
      const list = await api('/api/favorites'); const saved = list.some(j => j.id === Number(el.dataset.favorite));
      await api(`/api/favorites/${el.dataset.favorite}`, { method: saved ? 'DELETE' : 'POST' });
      toast(saved ? 'Lowongan dihapus dari daftar tersimpan.' : 'Lowongan disimpan.'); await renderRoute();
    } catch (error) { toast(error.message, true); }
  });
  document.querySelectorAll('[data-apply]').forEach(el => el.onclick = () => {
    const id = el.dataset.apply;
    openModal('Kirim lamaran', 'Lampirkan CV dan sampaikan minat Anda pada posisi ini.', `<form id="apply-form"><div class="field"><label for="resume">CV (PDF atau Word)</label><input id="resume" name="resume" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"><p class="helper">Ukuran maksimum 2 MB.</p></div><div class="field" style="margin-top:15px"><label for="coverLetter">Pesan untuk perusahaan</label><textarea id="coverLetter" name="coverLetter" placeholder="Ceritakan singkat mengapa Anda tertarik"></textarea></div></form>`, `<button class="button button-secondary" type="button" data-modal-close>Batal</button><button class="button button-primary" type="button" id="send-application">Kirim lamaran</button>`);
    document.querySelector('#send-application').onclick = async () => {
      const btn = document.querySelector('#send-application'); btn.disabled = true;
      try {
        const file = document.querySelector('#resume').files[0];
        if (file && file.size > 2_000_000) throw new Error('Ukuran CV maksimal 2 MB.');
        const resume = file ? await readFile(file) : null;
        await api('/api/applications', { method: 'POST', body: JSON.stringify({ jobId: Number(id), coverLetter: document.querySelector('#coverLetter').value, resume }) });
        closeModal(); toast('Lamaran berhasil dikirim.'); go('/applications');
      } catch (error) { toast(error.message, true); btn.disabled = false; }
    };
  });
  document.querySelector('#profile-form')?.addEventListener('submit', async event => {
    event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget));
    try { const result = await api('/api/profile', { method: 'PUT', body: JSON.stringify(data) }); state.user = result.user; state.profile = result.profile; toast('Profil berhasil diperbarui.'); await renderRoute(); }
    catch (error) { toast(error.message, true); }
  });
  document.querySelector('#job-form')?.addEventListener('submit', async event => {
    event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget));
    const id = event.currentTarget.dataset.editId;
    try { await api(id ? `/api/jobs/${id}` : '/api/jobs', { method: id ? 'PATCH' : 'POST', body: JSON.stringify(data) }); toast(id ? 'Perubahan lowongan disimpan.' : 'Lowongan dikirim untuk ditinjau admin.'); go('/company/jobs'); }
    catch (error) { toast(error.message, true); }
  });
  document.querySelectorAll('[data-review]').forEach(el => el.onclick = async () => {
    const [moderation, id] = el.dataset.review.split(':'); el.disabled = true;
    try { await api(`/api/jobs/${id}`, { method: 'PATCH', body: JSON.stringify({ moderation }) }); toast(moderation === 'approve' ? 'Lowongan disetujui dan ditayangkan.' : 'Lowongan ditolak.'); await renderRoute(); }
    catch (error) { toast(error.message, true); el.disabled = false; }
  });
  document.querySelectorAll('[data-close-job]').forEach(el => el.onclick = async () => {
    try { await api(`/api/jobs/${el.dataset.closeJob}`, { method: 'PATCH', body: JSON.stringify({ status: 'closed' }) }); toast('Lowongan telah ditutup.'); await renderRoute(); }
    catch (error) { toast(error.message, true); }
  });
  document.querySelectorAll('[data-status]').forEach(el => el.onchange = async () => {
    try { await api(`/api/applications/${el.dataset.status}`, { method: 'PATCH', body: JSON.stringify({ status: el.value }) }); toast('Status lamaran diperbarui.'); }
    catch (error) { toast(error.message, true); }
  });
  document.querySelectorAll('[data-view-app]').forEach(el => el.onclick = async () => {
    const apps = await api('/api/applications'); const item = apps.find(a => a.id === Number(el.dataset.viewApp));
    if (!item) return;
    openModal(`Lamaran · ${esc(item.candidate.name)}`, `${esc(item.job.title)} · diterima ${fmtDate(item.createdAt)}`, `<div class="grid"><div><p class="eyebrow">Pesan kandidat</p><p style="color:var(--muted);font-size:13px;line-height:1.6">${esc(item.coverLetter || 'Kandidat tidak menyertakan pesan.')}</p></div><div class="notice">${icon('file', 16)}<span>${item.resumeName ? `CV tersedia: ${esc(item.resumeName)}` : 'Kandidat belum melampirkan CV.'}</span></div></div>`, item.resumeName ? `<a class="button button-primary" href="/api/resumes/${encodeURIComponent(item.resumeName)}" target="_blank" rel="noopener">Unduh CV</a>` : '');
  });
  document.querySelector('#category-form')?.addEventListener('submit', async event => {
    event.preventDefault(); const name = new FormData(event.currentTarget).get('name');
    try { await api('/api/admin/categories', { method: 'POST', body: JSON.stringify({ name }) }); toast('Kategori ditambahkan.'); await renderRoute(); }
    catch (error) { toast(error.message, true); }
  });
  document.querySelectorAll('[data-delete-category]').forEach(el => el.onclick = async () => {
    try { await api(`/api/admin/categories/${el.dataset.deleteCategory}`, { method: 'DELETE' }); toast('Kategori dihapus.'); await renderRoute(); }
    catch (error) { toast(error.message, true); }
  });
  document.querySelectorAll('[data-delete-user]').forEach(el => el.onclick = async () => {
    const row = el.closest('tr');
    const name = row?.querySelector('.main-cell')?.textContent || 'pengguna ini';
    if (!window.confirm(`Hapus akun ${name} beserta data lamaran dan lowongannya? Tindakan ini tidak dapat dibatalkan.`)) return;
    try { await api(`/api/admin/users/${el.dataset.deleteUser}`, { method: 'DELETE' }); toast('Akun dan data terkait dihapus.'); await renderRoute(); }
    catch (error) { toast(error.message, true); }
  });
}

async function start() {
  if (state.token) {
    try { const result = await api('/api/me'); state.user = result.user; state.profile = result.profile; }
    catch { state.token = ''; localStorage.removeItem('jc-token'); }
  }
  window.addEventListener('hashchange', renderRoute);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });
  modalRoot.addEventListener('click', event => { if (event.target.matches('[data-modal-close]')) closeModal(); });
  await renderRoute();
}
start();
