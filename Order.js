const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name:     String,
    price:    Number,
    quantity: Number
  }],
  total:   { type: Number, required: true }, // USD
  status:  { type: String, default: 'pending' }, // pending → paid → shipped
  paymentIntent: String,
  address: {
    line1: String, city: String, country: String, zip: String
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);