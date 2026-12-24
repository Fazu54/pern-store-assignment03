const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/authMiddleware');

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders', error: err.message });
  }
});

router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const cartResult = await client.query(
      `SELECT ci.product_id, ci.quantity, p.price
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = $1`,
      [req.user.id]
    );

    if (cartResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const totalAmount = cartResult.rows.reduce(
      (sum, row) => sum + Number(row.price) * Number(row.quantity),
      0
    );

    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_amount, payment_status)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [req.user.id, totalAmount.toFixed(2), 'PAID (MOCK)']
    );

    await client.query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);
    await client.query('COMMIT');

    res.status(201).json({
      message: 'Mock payment successful. Order confirmed.',
      order: orderResult.rows[0],
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: 'Checkout failed', error: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;
