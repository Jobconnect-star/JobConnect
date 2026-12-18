const { database, getOnly, failed } = require('../lib/catalog');

module.exports = async function handler(req, res) {
  if (!getOnly(req, res)) return;
  try {
    const result = await database().query(
      'select nama from jobconnect.kategori order by nama'
    );
    return res.status(200).json(result.rows.map(row => row.nama));
  } catch (error) {
    return failed(res, error);
  }
};
