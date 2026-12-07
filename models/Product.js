const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  productId: { type: String, required: true, trim: true, maxlength: 40, unique: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  buy: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 0, validate: Number.isInteger },
  expires: { type: String, required: true },
  emoji: { type: String, default: "📦", maxlength: 16 }
}, { timestamps: true });

module.exports = mongoose.models.Product || mongoose.model("Product", productSchema);
