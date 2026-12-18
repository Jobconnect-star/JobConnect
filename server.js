const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const DATA = path.join(ROOT, 'data');
const STORE = path.join(DATA, 'store.json');
const UPLOADS = path.join(DATA, 'uploads');
const PORT = Number(process.env.PORT || 4178);
const sessions = new Map();

const categories = ['Teknologi Informasi', 'Desain & Kreatif', 'Pemasaran', 'Keuangan', 'Administrasi', 'Sumber Daya Manusia', 'Operasional', 'Pendidikan'];
const demoJobs = [
  { id: 101, companyId: 2, company: 'RuangKarya', title: 'Product Designer', category: 'Desain & Kreatif', location: 'Jakarta Selatan', type: 'Full-time', salaryMin: 9000000, salaryMax: 14000000, description: 'Rancang pengalaman digital yang sederhana dan membantu pengguna menyelesaikan pekerjaan mereka. Anda akan bekerja dekat dengan product manager dan tim engineering.', requirements: 'Portofolio produk digital; memahami proses riset dan prototyping; nyaman bekerja lintas fungsi.', status: 'published', createdAt: '2026-12-10' },
  { id: 102, companyId: 3, company: 'Nusa Data', title: 'Frontend Engineer', category: 'Teknologi Informasi', location: 'Bandung', type: 'Hybrid', salaryMin: 11000000, salaryMax: 17000000, description: 'Bangun antarmuka web yang cepat, mudah diakses, dan dapat diandalkan untuk produk analitik Nusa Data.', requirements: 'Pengalaman JavaScript; memahami HTML, CSS, dan API; terbiasa berkolaborasi dengan desainer.', status: 'published', createdAt: '2026-12-09' },
  { id: 103, companyId: 2, company: 'RuangKarya', title: 'People Operations Associate', category: 'Sumber Daya Manusia', location: 'Jakarta Selatan', type: 'Full-time', salaryMin: 7000000, salaryMax: 10000000, description: 'Bantu tim membangun pengalaman kerja yang tertata, inklusif, dan mendukung pertumbuhan setiap orang.', requirements: 'Komunikatif, rapi mengelola administrasi, dan tertarik pada pengalaman karyawan.', status: 'published', createdAt: '2026-12-08' },
  { id: 104, companyId: 4, company: 'Kawan Finansial', title: 'Analis Keuangan Junior', category: 'Keuangan', location: 'Surabaya', type: 'On-site', salaryMin: 6500000, salaryMax: 9500000, description: 'Dukung perencanaan keuangan dengan analisis yang teliti dan laporan yang jelas untuk tim bisnis.', requirements: 'Pendidikan keuangan atau akuntansi; mahir spreadsheet; teliti mengolah data.', status: 'published', createdAt: '2026-12-07' },
  { id: 105, companyId: 3, company: 'Nusa Data', title: 'Content Marketing Specialist', category: 'Pemasaran', location: 'Yogyakarta', type: 'Remote', salaryMin: 8000000, salaryMax: 12000000, description: 'Susun cerita produk yang bermanfaat melalui artikel, studi kasus, dan materi kampanye.', requirements: 'Portofolio tulisan; mampu menyederhanakan topik yang kompleks; memahami kanal digital.', status: 'published', createdAt: '2026-12-06' },
  { id: 106, companyId: 4, company: 'Kawan Finansial', title: 'Customer Care Representative', category: 'Operasional', location: 'Surabaya', type: 'Full-time', salaryMin: 5000000, salaryMax: 7000000, description: 'Bantu pelanggan memahami layanan dengan respons yang empatik, jelas, dan tepat waktu.', requirements: 'Komunikasi tertulis dan lisan yang baik; nyaman membantu banyak tipe pelanggan.', status: 'published', createdAt: '2026-12-05' },
  { id: 107, companyId: 2, company: 'RuangKarya', title: 'Data Analyst', category: 'Teknologi Informasi', location: 'Jakarta Selatan', type: 'Hybrid', salaryMin: 10000000, salaryMax: 15000000, description: 'Terjemahkan pertanyaan bisnis menjadi analisis data dan rekomendasi yang bisa ditindaklanjuti.', requirements: 'SQL dasar hingga menengah; teliti; mampu menjelaskan temuan kepada tim non-teknis.', status: 'published', createdAt: '2026-12-04' },
  { id: 108, companyId: 3, company: 'Nusa Data', title: 'UI Designer', category: 'Desain & Kreatif', location: 'Bandung', type: 'Full-time', salaryMin: 8500000, salaryMax: 12500000, description: 'Buat antarmuka yang konsisten untuk rangkaian produk web dan bantu menjaga sistem desain.', requirements: 'Portofolio UI; terbiasa membuat prototipe; memahami prinsip aksesibilitas dasar.', status: 'pending', createdAt: '2026-12-12' }
];

async function ensureStore() {
  await fs.mkdir(DATA, { recursive: true });
  await fs.mkdir(UPLOADS, { recursive: true });
  try { await fs.access(STORE); }
  catch {
    const seed = {
      users: [
        { id: 1, name: 'Admin JobConnect', email: 'admin@jobconnect.test', password: 'admin123', phone: '—', role: 'admin', createdAt: '2026-11-01' },
        { id: 2, name: 'Tim RuangKarya', email: 'hr@ruangkarya.test', password: 'kerja123', phone: '—', role: 'company', createdAt: '2026-11-02' },
        { id: 3, name: 'Nusa Data HR', email: 'hr@nusadata.test', password: 'kerja123', phone: '—', role: 'company', createdAt: '2026-11-03' },
        { id: 4, name: 'Kawan Finansial HR', email: 'hr@kawanfinansial.test', password: 'kerja123', phone: '—', role: 'company', createdAt: '2026-11-04' },
        { id: 5, name: 'Alya Putri', email: 'alya@jobconnect.test', password: 'kerja123', phone: '—', role: 'candidate', createdAt: '2026-11-10' }
      ],
      profiles: [
        { userId: 2, companyName: 'RuangKarya', address: 'Jakarta Selatan', description: 'Ruang untuk membuat karya digital yang berguna bagi banyak orang.', industry: 'Teknologi & Kreatif' },
        { userId: 3, companyName: 'Nusa Data', address: 'Bandung', description: 'Membantu bisnis membuat keputusan yang lebih baik dengan data.', industry: 'Teknologi Informasi' },
        { userId: 4, companyName: 'Kawan Finansial', address: 'Surabaya', description: 'Layanan keuangan yang dekat dan mudah dipahami.', industry: 'Keuangan' },
        { userId: 5, fullName: 'Alya Putri', location: 'Bandung', headline: 'Product designer yang menyukai masalah kompleks', about: 'Tertarik membangun produk yang ramah digunakan.', skills: 'Product design, Figma, Riset pengguna', phone: '—' }
      ],
      categories,
      jobs: demoJobs,
      applications: [
        { id: 501, userId: 5, jobId: 102, createdAt: '2026-12-11T09:30:00.000Z', resumeName: '', coverLetter: 'Saya tertarik dengan peran ini dan ingin berdiskusi lebih lanjut.', status: 'processing' },
        { id: 502, userId: 5, jobId: 105, createdAt: '2026-12-08T08:15:00.000Z', resumeName: '', coverLetter: 'Saya ingin ikut bercerita tentang produk Nusa Data.', status: 'pending' }
      ],
      favorites: [{ userId: 5, jobId: 101, createdAt: '2026-12-11T10:00:00.000Z' }],
      nextIds: { user: 6, job: 109, application: 503 }
    };
    await fs.writeFile(STORE, JSON.stringify(seed, null, 2));
  }
}

async function readStore() { await ensureStore(); return JSON.parse(await fs.readFile(STORE, 'utf8')); }
async function writeStore(data) { await fs.writeFile(STORE, JSON.stringify(data, null, 2)); }
function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(data));
}
function publicUser(user) {
  const { password, ...safe } = user;
  return safe;
}
function auth(req, res) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const userId = sessions.get(token);
  if (!userId) { send(res, 401, { error: 'Silakan masuk kembali untuk melanjutkan.' }); return null; }
  return userId;
}
async function body(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 7_000_000) throw new Error('Ukuran data terlalu besar.');
  }
  return raw ? JSON.parse(raw) : {};
}
function salary(job) {
  if (!job.salaryMin && !job.salaryMax) return 'Gaji dibicarakan';
  const fmt = n => 'Rp ' + new Intl.NumberFormat('id-ID').format(n);
  return `${fmt(job.salaryMin)} – ${fmt(job.salaryMax)}`;
}
function jobView(job, store) {
  const profile = store.profiles.find(p => p.userId === job.companyId) || {};
  return { ...job, company: profile.companyName || job.company || 'Perusahaan', companyLocation: profile.address || job.location, salary: salary(job) };
}

async function api(req, res, url) {
  const route = url.pathname.replace(/\/$/, '') || '/';
  const method = req.method;
  const store = await readStore();

  if (route === '/api/auth/login' && method === 'POST') {
    const input = await body(req);
    const user = store.users.find(u => u.email.toLowerCase() === String(input.email || '').trim().toLowerCase() && u.password === input.password);
    if (!user) return send(res, 401, { error: 'Email atau kata sandi tidak cocok.' });
    const token = crypto.randomBytes(24).toString('hex'); sessions.set(token, user.id);
    return send(res, 200, { token, user: publicUser(user) });
  }
  if (route === '/api/auth/register' && method === 'POST') {
    const input = await body(req);
    const email = String(input.email || '').trim().toLowerCase();
    const name = String(input.name || '').trim();
    if (!name || !email.includes('@') || String(input.password || '').length < 6) return send(res, 400, { error: 'Lengkapi nama, email, dan kata sandi minimal 6 karakter.' });
    if (!['candidate', 'company'].includes(input.role)) return send(res, 400, { error: 'Jenis akun tidak valid.' });
    if (store.users.some(u => u.email.toLowerCase() === email)) return send(res, 409, { error: 'Email sudah terdaftar.' });
    const user = { id: store.nextIds.user++, name, email, password: input.password, phone: String(input.phone || '—'), role: input.role, createdAt: new Date().toISOString().slice(0, 10) };
    store.users.push(user);
    store.profiles.push(input.role === 'company' ? { userId: user.id, companyName: name, address: '', industry: '', description: '' } : { userId: user.id, fullName: name, location: '', headline: '', about: '', skills: '', phone: user.phone });
    await writeStore(store);
    const token = crypto.randomBytes(24).toString('hex'); sessions.set(token, user.id);
    return send(res, 201, { token, user: publicUser(user) });
  }
  if (route === '/api/auth/logout' && method === 'POST') {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, ''); sessions.delete(token);
    return send(res, 200, { ok: true });
  }
  if (route === '/api/categories' && method === 'GET') return send(res, 200, store.categories);

  if (route === '/api/jobs' && method === 'GET') {
    const q = (url.searchParams.get('q') || '').toLowerCase();
    const category = url.searchParams.get('category') || '';
    const location = (url.searchParams.get('location') || '').toLowerCase();
    const type = url.searchParams.get('type') || '';
    const viewer = sessions.get((req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
    const viewerRole = store.users.find(u => u.id === viewer)?.role;
    let jobs = viewerRole === 'admin' ? store.jobs : viewerRole === 'company' ? store.jobs.filter(j => j.status === 'published' || j.companyId === viewer) : store.jobs.filter(j => j.status === 'published');
    jobs = jobs.filter(j => (!q || `${j.title} ${j.company} ${j.description} ${j.location}`.toLowerCase().includes(q)) && (!category || j.category === category) && (!location || j.location.toLowerCase().includes(location)) && (!type || j.type === type));
    return send(res, 200, jobs.map(j => jobView(j, store)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }
  const jobMatch = route.match(/^\/api\/jobs\/(\d+)$/);
  if (jobMatch && method === 'GET') {
    const job = store.jobs.find(j => j.id === Number(jobMatch[1]));
    if (!job || job.status !== 'published') return send(res, 404, { error: 'Lowongan tidak ditemukan.' });
    return send(res, 200, jobView(job, store));
  }

  const userId = auth(req, res);
  if (!userId) return;
  const user = store.users.find(u => u.id === userId);
  const profile = store.profiles.find(p => p.userId === userId) || {};
  if (route === '/api/me' && method === 'GET') return send(res, 200, { user: publicUser(user), profile });
  if (route === '/api/profile' && (method === 'PUT' || method === 'PATCH')) {
    const input = await body(req);
    const allow = user.role === 'company' ? ['companyName', 'address', 'industry', 'description'] : ['fullName', 'location', 'headline', 'about', 'skills', 'phone'];
    for (const key of allow) if (input[key] !== undefined) profile[key] = String(input[key]).trim();
    const pIndex = store.profiles.findIndex(p => p.userId === userId);
    if (pIndex >= 0) store.profiles[pIndex] = profile; else store.profiles.push({ ...profile, userId });
    if (input.fullName || input.companyName) user.name = input.fullName || input.companyName;
    if (input.phone !== undefined) user.phone = String(input.phone);
    await writeStore(store);
    return send(res, 200, { user: publicUser(user), profile });
  }
  if (route === '/api/dashboard' && method === 'GET') {
    const jobs = store.jobs;
    if (user.role === 'candidate') {
      const mine = store.applications.filter(a => a.userId === userId);
      return send(res, 200, { jobs: jobs.filter(j => j.status === 'published').length, applications: mine.length, pending: mine.filter(a => a.status === 'pending' || a.status === 'processing').length, favorites: store.favorites.filter(f => f.userId === userId).length, recentApplications: mine.slice(-4).reverse().map(a => ({ ...a, job: jobView(jobs.find(j => j.id === a.jobId) || {}, store) })) });
    }
    if (user.role === 'company') {
      const mineJobs = jobs.filter(j => j.companyId === userId);
      const apps = store.applications.filter(a => mineJobs.some(j => j.id === a.jobId));
      return send(res, 200, { jobs: mineJobs.length, activeJobs: mineJobs.filter(j => j.status === 'published').length, pendingJobs: mineJobs.filter(j => j.status === 'pending').length, applications: apps.length, newApplications: apps.filter(a => a.status === 'pending').length, recentApplications: apps.slice(-5).reverse().map(a => ({ ...a, candidate: publicUser(store.users.find(u => u.id === a.userId) || {}), job: jobView(mineJobs.find(j => j.id === a.jobId), store) })) });
    }
    return send(res, 200, { users: store.users.length, jobs: jobs.length, pendingJobs: jobs.filter(j => j.status === 'pending').length, applications: store.applications.length, published: jobs.filter(j => j.status === 'published').length });
  }
  if (route === '/api/jobs' && method === 'POST') {
    if (user.role !== 'company') return send(res, 403, { error: 'Fitur ini khusus akun perusahaan.' });
    const input = await body(req);
    const title = String(input.title || '').trim();
    if (!title || !String(input.description || '').trim() || !String(input.location || '').trim()) return send(res, 400, { error: 'Isi posisi, lokasi, dan deskripsi pekerjaan.' });
    const newJob = { id: store.nextIds.job++, companyId: userId, company: profile.companyName || user.name, title, category: input.category || store.categories[0], location: String(input.location).trim(), type: input.type || 'Full-time', salaryMin: Number(input.salaryMin || 0), salaryMax: Number(input.salaryMax || 0), description: String(input.description).trim(), requirements: String(input.requirements || '').trim(), status: 'pending', createdAt: new Date().toISOString().slice(0, 10) };
    store.jobs.push(newJob); await writeStore(store);
    return send(res, 201, jobView(newJob, store));
  }
  if (jobMatch && (method === 'PATCH' || method === 'PUT')) {
    const job = store.jobs.find(j => j.id === Number(jobMatch[1]));
    if (!job) return send(res, 404, { error: 'Lowongan tidak ditemukan.' });
    if (user.role !== 'admin' && job.companyId !== userId) return send(res, 403, { error: 'Anda tidak dapat mengubah lowongan ini.' });
    const input = await body(req);
    if (user.role === 'admin' && input.moderation) {
      if (!['approve', 'reject'].includes(input.moderation)) return send(res, 400, { error: 'Keputusan moderasi tidak valid.' });
      job.status = input.moderation === 'approve' ? 'published' : 'rejected';
    } else {
      for (const key of ['title', 'category', 'location', 'type', 'description', 'requirements']) if (input[key] !== undefined) job[key] = String(input[key]).trim();
      if (input.salaryMin !== undefined) job.salaryMin = Number(input.salaryMin) || 0;
      if (input.salaryMax !== undefined) job.salaryMax = Number(input.salaryMax) || 0;
      if (input.status === 'closed') job.status = 'closed';
    }
    await writeStore(store); return send(res, 200, jobView(job, store));
  }
  if (route === '/api/applications' && method === 'GET') {
    let list = store.applications;
    if (user.role === 'candidate') list = list.filter(a => a.userId === userId);
    if (user.role === 'company') list = list.filter(a => store.jobs.some(j => j.id === a.jobId && j.companyId === userId));
    return send(res, 200, list.slice().reverse().map(a => ({ ...a, job: jobView(store.jobs.find(j => j.id === a.jobId) || {}, store), candidate: publicUser(store.users.find(u => u.id === a.userId) || {}) })));
  }
  if (route === '/api/applications' && method === 'POST') {
    if (user.role !== 'candidate') return send(res, 403, { error: 'Hanya pencari kerja yang dapat mengirim lamaran.' });
    const input = await body(req);
    const job = store.jobs.find(j => j.id === Number(input.jobId) && j.status === 'published');
    if (!job) return send(res, 404, { error: 'Lowongan sudah tidak tersedia.' });
    if (store.applications.some(a => a.jobId === job.id && a.userId === userId)) return send(res, 409, { error: 'Anda sudah melamar posisi ini.' });
    let resumeName = '';
    if (input.resume?.data && input.resume?.name) {
      const ext = path.extname(String(input.resume.name)).toLowerCase();
      if (!['.pdf', '.doc', '.docx'].includes(ext)) return send(res, 400, { error: 'CV harus berupa PDF atau Word.' });
      const encoded = String(input.resume.data).replace(/^data:[^,]+;base64,/, '');
      const file = Buffer.from(encoded, 'base64');
      if (file.length > 2_000_000) return send(res, 400, { error: 'Ukuran CV maksimal 2 MB.' });
      resumeName = `${crypto.randomBytes(10).toString('hex')}${ext}`;
      await fs.writeFile(path.join(UPLOADS, resumeName), file);
    }
    const application = { id: store.nextIds.application++, userId, jobId: job.id, createdAt: new Date().toISOString(), resumeName, coverLetter: String(input.coverLetter || '').trim(), status: 'pending' };
    store.applications.push(application); await writeStore(store);
    return send(res, 201, { ...application, job: jobView(job, store) });
  }
  const applicationMatch = route.match(/^\/api\/applications\/(\d+)$/);
  if (applicationMatch && method === 'PATCH') {
    const application = store.applications.find(a => a.id === Number(applicationMatch[1]));
    if (!application) return send(res, 404, { error: 'Lamaran tidak ditemukan.' });
    const job = store.jobs.find(j => j.id === application.jobId);
    if (user.role !== 'admin' && (user.role !== 'company' || job.companyId !== userId)) return send(res, 403, { error: 'Anda tidak dapat mengubah lamaran ini.' });
    const input = await body(req);
    if (!['pending', 'processing', 'accepted', 'rejected'].includes(input.status)) return send(res, 400, { error: 'Status lamaran tidak valid.' });
    application.status = input.status; await writeStore(store); return send(res, 200, application);
  }
  if (route === '/api/favorites' && method === 'GET') {
    if (user.role !== 'candidate') return send(res, 403, { error: 'Favorit tersedia untuk pencari kerja.' });
    return send(res, 200, store.favorites.filter(f => f.userId === userId).map(f => jobView(store.jobs.find(j => j.id === f.jobId) || {}, store)).filter(j => j.status === 'published'));
  }
  const favoriteMatch = route.match(/^\/api\/favorites\/(\d+)$/);
  if (favoriteMatch && (method === 'POST' || method === 'DELETE')) {
    if (user.role !== 'candidate') return send(res, 403, { error: 'Favorit tersedia untuk pencari kerja.' });
    const jobId = Number(favoriteMatch[1]);
    if (method === 'POST') {
      if (!store.jobs.some(j => j.id === jobId && j.status === 'published')) return send(res, 404, { error: 'Lowongan tidak ditemukan.' });
      if (!store.favorites.some(f => f.userId === userId && f.jobId === jobId)) store.favorites.push({ userId, jobId, createdAt: new Date().toISOString() });
    } else store.favorites = store.favorites.filter(f => !(f.userId === userId && f.jobId === jobId));
    await writeStore(store); return send(res, 200, { ok: true });
  }
  if (route === '/api/admin/users' && method === 'GET') {
    if (user.role !== 'admin') return send(res, 403, { error: 'Khusus admin.' });
    return send(res, 200, store.users.map(publicUser));
  }
  const adminUserMatch = route.match(/^\/api\/admin\/users\/(\d+)$/);
  if (adminUserMatch && method === 'DELETE') {
    if (user.role !== 'admin') return send(res, 403, { error: 'Khusus admin.' });
    const targetId = Number(adminUserMatch[1]);
    if (targetId === userId) return send(res, 400, { error: 'Akun admin yang sedang digunakan tidak dapat dihapus.' });
    const target = store.users.find(u => u.id === targetId);
    if (!target) return send(res, 404, { error: 'Pengguna tidak ditemukan.' });
    const ownedJobs = store.jobs.filter(j => j.companyId === targetId).map(j => j.id);
    for (const [token, sessionUserId] of sessions) if (sessionUserId === targetId) sessions.delete(token);
    store.users = store.users.filter(u => u.id !== targetId);
    store.profiles = store.profiles.filter(p => p.userId !== targetId);
    store.applications = store.applications.filter(a => a.userId !== targetId && !ownedJobs.includes(a.jobId));
    store.favorites = store.favorites.filter(f => f.userId !== targetId && !ownedJobs.includes(f.jobId));
    store.jobs = store.jobs.filter(j => j.companyId !== targetId);
    await writeStore(store); return send(res, 200, { ok: true });
  }
  if (route === '/api/admin/categories' && method === 'POST') {
    if (user.role !== 'admin') return send(res, 403, { error: 'Khusus admin.' });
    const input = await body(req); const value = String(input.name || '').trim();
    if (!value) return send(res, 400, { error: 'Nama kategori wajib diisi.' });
    if (!store.categories.includes(value)) store.categories.push(value);
    await writeStore(store); return send(res, 201, store.categories);
  }
  if (route === '/api/admin/categories' && method === 'GET') {
    if (user.role !== 'admin') return send(res, 403, { error: 'Khusus admin.' });
    return send(res, 200, store.categories);
  }
  const categoryMatch = route.match(/^\/api\/admin\/categories\/(\d+)$/);
  if (categoryMatch && method === 'DELETE') {
    if (user.role !== 'admin') return send(res, 403, { error: 'Khusus admin.' });
    const index = Number(categoryMatch[1]);
    if (index < 0 || index >= store.categories.length) return send(res, 404, { error: 'Kategori tidak ditemukan.' });
    store.categories.splice(index, 1); await writeStore(store); return send(res, 200, store.categories);
  }
  if (route.startsWith('/api/admin/')) {
    if (user.role !== 'admin') return send(res, 403, { error: 'Khusus admin.' });
    return send(res, 404, { error: 'Endpoint admin tidak ditemukan.' });
  }
  const resumeMatch = route.match(/^\/api\/resumes\/([a-f0-9]+\.(?:pdf|doc|docx))$/i);
  if (resumeMatch && method === 'GET') {
    const app = store.applications.find(a => a.resumeName === resumeMatch[1]);
    const resumeJob = app && store.jobs.find(j => j.id === app.jobId);
    if (!app || (user.role !== 'admin' && app.userId !== userId && resumeJob?.companyId !== userId)) return send(res, 403, { error: 'CV tidak tersedia untuk akun ini.' });
    try {
      const file = await fs.readFile(path.join(UPLOADS, resumeMatch[1]));
      res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Disposition': `attachment; filename="${resumeMatch[1]}"` }); return res.end(file);
    } catch { return send(res, 404, { error: 'Berkas tidak ditemukan.' }); }
  }
  return send(res, 404, { error: 'Endpoint tidak ditemukan.' });
}

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    let filePath = path.join(PUBLIC, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
    if (!filePath.startsWith(PUBLIC)) return send(res, 403, { error: 'Tidak diizinkan.' });
    try {
      const content = await fs.readFile(filePath);
      res.writeHead(200, { 'Content-Type': types[path.extname(filePath)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(content);
    } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Halaman tidak ditemukan.'); }
  } catch (error) {
    send(res, 500, { error: error.message || 'Terjadi kesalahan pada server.' });
  }
});

server.listen(PORT, '127.0.0.1', () => console.log(`JobConnect berjalan di http://127.0.0.1:${PORT}`));
