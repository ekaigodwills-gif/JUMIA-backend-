const router = require('express').Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { auth, adminOnly } = require('../middleware/auth');

router.use(auth, adminOnly);

// Add product
router.post('/products', async (req, res) => {
  const product = await Product.create(req.body);
  res.json(product);
});

// Update product
router.put('/products/:id', async (req, res) => {
  res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});

// Delete product
router.delete('/products/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Get all orders
router.get('/orders', async (req, res) => {
  res.json(await Order.find().populate('user', 'name email').sort({ createdAt: -1 }));
});

// Make a user admin (run once manually or via DB)
router.post('/make-admin', async (req, res) => {
  const u = await User.findOneAndUpdate({ email: req.body.email }, { isAdmin: true }, { new: true });
  res.json(u);
});

module.exports = router;