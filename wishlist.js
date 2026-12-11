const router = require('express').Router();
const User = require('../models/User');
const { auth } = require('../middleware/auth');

// GET my wishlist
router.get('/', auth, async (req, res) => {
  const user = await User.findById(req.user.id).populate('wishlist');
  res.json(user.wishlist || []);
});

// POST toggle wishlist item
router.post('/:productId', auth, async (req, res) => {
  const user = await User.findById(req.user.id);
  const id = req.params.productId;

  if (!user.wishlist) user.wishlist = [];
  const idx = user.wishlist.findIndex(p => p.toString() === id);

  let saved;
  if (idx >= 0) {
    user.wishlist.splice(idx, 1);
    saved = false;
  } else {
    user.wishlist.push(id);
    saved = true;
  }
  await user.save();
  res.json({ saved });
});

// DELETE (explicit)
router.delete('/:productId', auth, async (req, res) => {
  const user = await User.findById(req.user.id);
  user.wishlist = (user.wishlist || []).filter(p => p.toString() !== req.params.productId);
  await user.save();
  res.json({ ok: true });
});

module.exports = router;