const router = require('express').Router();
const Order = require('../models/Order');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET);

// Create checkout session (Stripe)
router.post('/checkout', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('cart.product');
    if (!user.cart.length) return res.status(400).json({ message: 'Cart empty' });

    const total = user.cart.reduce((s, i) => s + i.product.price * i.quantity, 0);

    // Create order (pending)
    const order = await Order.create({
      user: user._id,
      items: user.cart.map(i => ({
        product: i.product._id,
        name: i.product.name,
        price: i.product.price,
        quantity: i.quantity
      })),
      total,
      address: req.body.address
    });

    // Stripe session (uses USD)
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: user.cart.map(i => ({
        price_data: {
          currency: 'usd',
          product_data: { name: i.product.name },
          unit_amount: Math.round(i.product.price * 100)
        },
        quantity: i.quantity
      })),
      success_url: `http://localhost:5500/cart.html?success=true&order=${order._id}`,
      cancel_url: `http://localhost:5500/cart.html?canceled=true`,
      metadata: { orderId: order._id.toString() }
    });

    order.paymentIntent = session.id;
    await order.save();
    res.json({ url: session.url, orderId: order._id });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Confirm payment (called after Stripe success — or via webhook in production)
router.post('/:id/confirm', auth, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  order.status = 'paid';
  await order.save();
  // clear cart
  await User.findByIdAndUpdate(req.user.id, { cart: [] });
  res.json(order);
});

// User's orders
router.get('/my', auth, async (req, res) => {
  res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 }));
});

module.exports = router;