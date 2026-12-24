const router = require('express').Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const {
      search = '',
      category = '',
      sortBy = 'id',
      order = 'asc',
      page = 1,
      limit = 5,
    } = req.query;

    const allowedSort = ['id', 'name', 'price', 'stock'];
    const sortColumn = allowedSort.includes(sortBy) ? sortBy : 'id';
    const sortDir = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Number(limit) || 5);
    const offset = (pageNum - 1) * limitNum;

    const params = [];
    let whereSql = 'WHERE 1=1';

    if (search.trim()) {
      params.push(`%${search.trim()}%`);
      whereSql += ` AND p.name ILIKE $${params.length}`;
    }

    if (category.trim()) {
      params.push(category.trim());
      whereSql += ` AND c.name = $${params.length}`;
    }

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       ${whereSql}`,
      params
    );

    const dataParams = [...params, limitNum, offset];
    const dataResult = await pool.query(
      `SELECT p.id, p.name, p.price, p.stock, p.category_id, c.name AS category
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       ${whereSql}
       ORDER BY p.${sortColumn} ${sortDir}
       LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams
    );

    const categoriesResult = await pool.query('SELECT id, name FROM categories ORDER BY name ASC');

    res.json({
      items: dataResult.rows,
      total: countResult.rows[0].total,
      page: pageNum,
      limit: limitNum,
      categories: categoriesResult.rows,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load products', error: err.message });
  }
});

module.exports = router;
