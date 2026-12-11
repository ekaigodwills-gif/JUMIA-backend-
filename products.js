const router = require('express').Router();
const Product = require('../models/Product');

// GET /api/products?q=phone&category=Phones&sort=price-asc
router.get('/', async (req, res) => {
  const { q, category, sort } = req.query;

  const filter = {};
  if (q) filter.name = new RegExp(q, 'i');
  if (category) filter.category = category;

  let query = Product.find(filter);

  if (sort === 'price-asc')  query = query.sort({ price: 1 });
  else if (sort === 'price-desc') query = query.sort({ price: -1 });
  else if (sort === 'name-asc')   query = query.sort({ name: 1 });
  else query = query.sort({ createdAt: -1 });

  res.json(await query);
});

router.get('/:id', async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Product not found' });
  res.json(p);
});

module.exports = router;