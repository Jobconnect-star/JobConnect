const { Pool } = require('pg');

let pool;
function database() {
  if (!process.env.DATABASE_URL) throw new Error('Database belum dikonfigurasi');
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 1,
      connectionTimeoutMillis: 10000
    });
  }
  return pool;
}

const jobSelect = `
  select l.id, l.judul as title, l.deskripsi as description,
    l.kualifikasi as requirements, l.lokasi as location,
    l.jenis_pekerjaan as type, l.status, l.created_at as "createdAt",
    p.nama_perusahaan as company, p.alamat as "companyLocation",
    k.nama as category, l.gaji_min, l.gaji_max
  from jobconnect.lowongan l
  join jobconnect.profil_perusahaan p on p.id = l.perusahaan_id
  join jobconnect.kategori k on k.id = l.kategori_id
`;

function formatJob(row) {
  const { gaji_min, gaji_max, ...job } = row;
  const rupiah = value => 'Rp ' + new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0
  }).format(Number(value));
  const salary = gaji_min == null && gaji_max == null
    ? 'Gaji dibicarakan'
    : gaji_min == null ? rupiah(gaji_max)
    : gaji_max == null ? rupiah(gaji_min)
    : rupiah(gaji_min) + ' – ' + rupiah(gaji_max);
  return { ...job, id: Number(job.id), salary };
}

function getOnly(req, res) {
  if (req.method === 'GET') return true;
  res.setHeader('Allow', 'GET');
  res.status(405).json({ error: 'Metode tidak tersedia.' });
  return false;
}

function failed(res) {
  return res.status(500).json({ error: 'Data gagal dimuat. Periksa konfigurasi database.' });
}

module.exports = { database, jobSelect, formatJob, getOnly, failed };
