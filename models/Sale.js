const mongoose = require("mongoose");

const saleItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  emoji: { type: String, default: "📦" },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger }
}, { _id: false });

const saleSchema = new mongoose.Schema({
  seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  customer: { type: String, required: true, default: "Walk-in customer" },
  method: { type: String, enum: ["Cash", "QR Payment"], required: true },
  items: { type: [saleItemSchema], required: true },
  total: { type: Number, required: true, min: 0 }
}, { timestamps: true });

saleSchema.index({ createdAt: -1 });

module.exports = mongoose.models.Sale || mongoose.model("Sale", saleSchema);
