const { database, jobSelect, formatJob, getOnly, failed } = require('../lib/catalog');

module.exports = async function handler(req, res) {
  if (!getOnly(req, res)) return;
  try {
    const query = req.query || {};
    const value = key => typeof query[key] === 'string' ? query[key].trim() : '';
    const search = '%' + value('q') + '%';
    const category = value('category');
    const location = value('location');
    const type = value('type');
    const result = await database().query(jobSelect + `
      where l.status = 'published'
        and ($1 = '%%' or l.judul ilike $1 or p.nama_perusahaan ilike $1)
        and ($2 = '' or k.nama = $2)
        and ($3 = '' or l.lokasi ilike '%' || $3 || '%')
        and ($4 = '' or l.jenis_pekerjaan = $4)
      order by l.created_at desc, l.id desc
    `, [search, category, location, type]);
    return res.status(200).json(result.rows.map(formatJob));
  } catch (error) {
    return failed(res, error);
  }
};
