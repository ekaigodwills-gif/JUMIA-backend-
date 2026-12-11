const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  description: String,
  price:       { type: Number, required: true }, // in USD
  image:       String,
  category:    String,
  stock:       { type: Number, default: 100 }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);