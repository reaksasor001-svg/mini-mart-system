const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  emoji: { type: String, default: "📦" },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  items: { type: [orderItemSchema], required: true },
  total: { type: Number, required: true, min: 0 },
  paymentMethod: { type: String, enum: ["Cash on delivery"], required: true, default: "Cash on delivery" },
  paymentStatus: { type: String, enum: ["Unpaid", "Paid"], required: true, default: "Unpaid" },
  status: { type: String, enum: ["Placed", "Processing", "Ready", "Completed"], required: true, default: "Placed" }
}, { timestamps: true });

orderSchema.index({ customer: 1, createdAt: -1 });

module.exports = mongoose.models.Order || mongoose.model("Order", orderSchema);
