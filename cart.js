const router = require('express').Router();
const User = require('../models/User');
const { auth } = require('../middleware/auth');

// Get cart
router.get('/', auth, async (req, res) => {
  const user = await User.findById(req.user.id).populate('cart.product');
  res.json(user.cart);
});

// Add / update item
router.post('/', auth, async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const user = await User.findById(req.user.id);
  const idx = user.cart.findIndex(i => i.product.toString() === productId);
  if (idx >= 0) user.cart[idx].quantity += quantity;
  else user.cart.push({ product: productId, quantity });
  await user.save();
  await user.populate('cart.product');
  res.json(user.cart);
});

// Remove item
router.delete('/:productId', auth, async (req, res) => {
  const user = await User.findById(req.user.id);
  user.cart = user.cart.filter(i => i.product.toString() !== req.params.productId);
  await user.save();
  await user.populate('cart.product');
  res.json(user.cart);
});

module.exports = router;