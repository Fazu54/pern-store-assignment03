const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/authMiddleware');

router.use(auth);

async function getUserCart(userId) {
  const result = await pool.query(
    `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, c.name AS category
     FROM cart_items ci
     JOIN products p ON ci.product_id = p.id
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE ci.user_id = $1
     ORDER BY ci.id ASC`,
    [userId]
  );
  return result.rows;
}

router.get('/', async (req, res) => {
  try {
    const items = await getUserCart(req.user.id);
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch cart', error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;
    const qty = Math.max(1, Number(quantity) || 1);

    await pool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
      [req.user.id, product_id, qty]
    );

    const items = await getUserCart(req.user.id);
    res.status(201).json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to add cart item', error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { quantity } = req.body;
    const qty = Number(quantity);

    if (qty <= 0) {
      await pool.query('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    } else {
      await pool.query(
        'UPDATE cart_items SET quantity = $1 WHERE id = $2 AND user_id = $3',
        [qty, req.params.id, req.user.id]
      );
    }

    const items = await getUserCart(req.user.id);
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update cart item', error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    const items = await getUserCart(req.user.id);
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove cart item', error: err.message });
  }
});

module.exports = router;
