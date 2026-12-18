const { database, jobSelect, formatJob, getOnly, failed } = require('../lib/catalog');

module.exports = async function handler(req, res) {
  if (!getOnly(req, res)) return;
  const id = req.query?.id;
  if (typeof id !== 'string' || !/^[1-9]\d{0,17}$/.test(id)) {
    return res.status(400).json({ error: 'ID lowongan tidak valid.' });
  }
  try {
    const result = await database().query(
      jobSelect + " where l.id = $1 and l.status = 'published'",
      [id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Lowongan tidak ditemukan.' });
    return res.status(200).json(formatJob(result.rows[0]));
  } catch (error) {
    return failed(res, error);
  }
};
