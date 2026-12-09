const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Sale = require("../models/Sale");
const StoreSetting = require("../models/StoreSetting");
const { requireAuth } = require("./auth");

const router = express.Router();
const staffRoles = ["Admin", "Manager", "Staff"];

function requireRoles(roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: "Your account cannot access this store feature." });
    next();
  };
}

function productForUser(product, customerView) {
  const result = {
    id: product.productId,
    name: product.name,
    category: product.category,
    price: product.price,
    quantity: product.quantity,
    expires: product.expires,
    emoji: product.emoji
  };
  if (!customerView) result.buy = product.buy;
  return result;
}

function normalizeProduct(input) {
  if (!input || typeof input !== "object") return null;
  const product = {
    productId: typeof input.id === "string" ? input.id.trim() : "",
    name: typeof input.name === "string" ? input.name.trim() : "",
    category: typeof input.category === "string" ? input.category.trim() : "",
    buy: Number(input.buy),
    price: Number(input.price),
    quantity: Number(input.quantity),
    expires: typeof input.expires === "string" ? input.expires : "",
    emoji: typeof input.emoji === "string" && input.emoji.trim() ? input.emoji.trim() : "📦"
  };
  if (!product.productId || product.productId.length > 40) return null;
  if (!product.name || product.name.length > 120 || !product.category || product.category.length > 60) return null;
  if (!Number.isFinite(product.buy) || product.buy < 0 || !Number.isFinite(product.price) || product.price < 0) return null;
  if (!Number.isInteger(product.quantity) || product.quantity < 0 || product.quantity > 100000000) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(product.expires) || Number.isNaN(Date.parse(`${product.expires}T00:00:00Z`))) return null;
  return product;
}

function orderForUser(order) {
  const customer = order.customer && String(order.customer);
  return {
    id: String(order._id),
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    items: order.items.map((item) => ({
      productId: item.productId,
      name: item.name,
      emoji: item.emoji,
      price: item.price,
      quantity: item.quantity
    })),
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus || "Unpaid",
    status: order.status,
    createdAt: order.createdAt,
    ...(customer ? { customerId: customer } : {})
  };
}

async function restoreReservedStock(reservedProducts) {
  const products = reservedProducts.splice(0);
  const failures = [];
  for (const reserved of products) {
    try {
      await Product.updateOne({ _id: reserved._id }, { $inc: { quantity: reserved.quantity } });
    } catch (error) {
      failures.push(error);
    }
  }
  if (failures.length) throw failures[0];
}

router.use(requireAuth);

router.get("/products", async (req, res, next) => {
  try {
    const products = await Product.find({}).sort({ name: 1 });
    res.json({ products: products.map((product) => productForUser(product, req.user.role === "Customer")) });
  } catch (error) {
    next(error);
  }
});

router.post("/products/seed", requireRoles(["Admin"]), async (req, res, next) => {
  const products = req.body?.products;
  if (!Array.isArray(products) || products.length === 0 || products.length > 500) {
    return res.status(400).json({ error: "Provide between 1 and 500 products to initialize the store catalog." });
  }
  const normalized = products.map(normalizeProduct);
  if (normalized.some((product) => !product)) return res.status(400).json({ error: "One or more product records are invalid." });
  if (new Set(normalized.map((product) => product.productId.toLowerCase())).size !== normalized.length) {
    return res.status(400).json({ error: "Product IDs must be unique." });
  }

  try {
    const initialized = await StoreSetting.exists({ key: "productCatalogInitialized" });
    if (initialized) {
      const current = await Product.find({}).sort({ name: 1 });
      return res.json({ products: current.map((product) => productForUser(product, false)) });
    }
    if (await Product.exists({})) {
      await StoreSetting.updateOne({ key: "productCatalogInitialized" }, { $set: { value: true } }, { upsert: true });
      const current = await Product.find({}).sort({ name: 1 });
      return res.json({ products: current.map((product) => productForUser(product, false)) });
    }
    try {
      await Product.insertMany(normalized);
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
    await StoreSetting.updateOne({ key: "productCatalogInitialized" }, { $set: { value: true } }, { upsert: true });
    const saved = await Product.find({}).sort({ name: 1 });
    res.status(201).json({ products: saved.map((product) => productForUser(product, false)) });
  } catch (error) {
    next(error);
  }
});

router.post("/products", requireRoles(["Admin", "Manager"]), async (req, res, next) => {
  const product = normalizeProduct(req.body);
  if (!product) return res.status(400).json({ error: "Check the product details and try again." });
  try {
    const saved = await Product.create(product);
    await StoreSetting.updateOne({ key: "productCatalogInitialized" }, { $set: { value: true } }, { upsert: true });
    res.status(201).json({ product: productForUser(saved, false) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "That product ID is already in use." });
    next(error);
  }
});

router.patch("/products/:productId", requireRoles(["Admin", "Manager"]), async (req, res, next) => {
  const product = normalizeProduct(req.body);
  if (!product) return res.status(400).json({ error: "Check the product details and try again." });
  try {
    const saved = await Product.findOneAndUpdate({ productId: req.params.productId }, { $set: product }, { new: true, runValidators: true });
    if (!saved) return res.status(404).json({ error: "Product not found." });
    await StoreSetting.updateOne({ key: "productCatalogInitialized" }, { $set: { value: true } }, { upsert: true });
    res.json({ product: productForUser(saved, false) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "That product ID is already in use." });
    next(error);
  }
});

router.delete("/products/:productId", requireRoles(["Admin"]), async (req, res, next) => {
  try {
    const removed = await Product.findOneAndDelete({ productId: req.params.productId });
    if (!removed) return res.status(404).json({ error: "Product not found." });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

router.post("/products/:productId/stock", requireRoles(["Admin", "Manager"]), async (req, res, next) => {
  const quantity = Number(req.body?.quantity);
  if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 100000000) {
    return res.status(400).json({ error: "Enter a whole number of units greater than zero." });
  }
  try {
    const product = await Product.findOneAndUpdate({ productId: req.params.productId }, { $inc: { quantity } }, { new: true });
    if (!product) return res.status(404).json({ error: "Product not found." });
    res.json({ product: productForUser(product, false) });
  } catch (error) {
    next(error);
  }
});

router.get("/sales", requireRoles(staffRoles), async (req, res, next) => {
  try {
    const [sales, completedOrders] = await Promise.all([
      Sale.find({}).sort({ createdAt: -1 }).limit(500),
      Order.find({ status: "Completed" }).sort({ createdAt: -1 }).limit(500)
    ]);
    const transactions = [
      ...sales.map((sale) => ({
        id: String(sale._id),
        date: sale.createdAt,
        customer: sale.customer,
        method: sale.method,
        items: sale.items,
        total: sale.total
      })),
      ...completedOrders.map((order) => ({
        id: `ORDER-${String(order._id)}`,
        date: order.updatedAt,
        customer: order.customerName,
        method: order.paymentMethod,
        items: order.items,
        total: order.total
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 500);
    res.json({
      sales: transactions
    });
  } catch (error) {
    next(error);
  }
});

router.post("/sales/checkout", requireRoles(["Admin", "Staff"]), async (req, res, next) => {
  const requestedItems = req.body?.items;
  const method = req.body?.method;
  if (!["Cash", "QR Payment"].includes(method)) return res.status(400).json({ error: "Choose Cash or QR Payment." });
  if (!Array.isArray(requestedItems) || requestedItems.length === 0 || requestedItems.length > 30) {
    return res.status(400).json({ error: "Add between 1 and 30 products to the sale." });
  }
  const quantities = new Map();
  for (const item of requestedItems) {
    const productId = typeof item?.productId === "string" ? item.productId.trim() : "";
    const quantity = Number(item?.quantity);
    if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ error: "Each sale item needs a product ID and a quantity from 1 to 99." });
    }
    quantities.set(productId, (quantities.get(productId) || 0) + quantity);
  }
  if ([...quantities.values()].some((quantity) => quantity > 99)) {
    return res.status(400).json({ error: "A sale can include no more than 99 units of each product." });
  }

  const requestedCash = Number(req.body?.cashReceived);
  if (method === "Cash" && (!Number.isFinite(requestedCash) || requestedCash < 0)) {
    return res.status(400).json({ error: "Enter the cash received from the customer." });
  }

  const reserved = [];
  try {
    const items = [];
    for (const [productId, quantity] of quantities) {
      const product = await Product.findOneAndUpdate(
        { productId, quantity: { $gte: quantity } },
        { $inc: { quantity: -quantity } },
        { new: true }
      );
      if (!product) {
        await restoreReservedStock(reserved);
        return res.status(409).json({ error: `There is not enough stock for ${productId}. Refresh inventory and try again.` });
      }
      reserved.push({ _id: product._id, quantity });
      items.push({ productId: product.productId, name: product.name, emoji: product.emoji, price: product.price, quantity });
    }
    const total = Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
    if (method === "Cash" && requestedCash < total) {
      await restoreReservedStock(reserved);
      return res.status(400).json({ error: "Cash received must cover the amount due." });
    }
    const sale = await Sale.create({
      seller: req.user._id,
      customer: "Walk-in customer",
      method,
      items,
      total
    });
    res.status(201).json({
      sale: {
        id: String(sale._id),
        date: sale.createdAt,
        customer: sale.customer,
        method: sale.method,
        items: sale.items,
        total: sale.total,
        change: method === "Cash" ? requestedCash - total : 0
      }
    });
  } catch (error) {
    if (reserved.length) {
      try {
        await restoreReservedStock(reserved);
      } catch (restoreError) {
        console.error("Could not restore product quantities after a sale error:", restoreError.message);
      }
    }
    next(error);
  }
});

router.post("/orders", requireRoles(["Customer"]), async (req, res, next) => {
  const requestedItems = req.body?.items;
  const paymentMethod = req.body?.paymentMethod;
  if (!["Cash on delivery", "Cash", "QR Payment"].includes(paymentMethod)) {
    return res.status(400).json({ error: "Choose Cash on delivery, Cash, or QR Payment." });
  }
  const requestedCash = Number(req.body?.cashReceived);
  if (paymentMethod === "Cash" && (!Number.isFinite(requestedCash) || requestedCash < 0)) {
    return res.status(400).json({ error: "Enter the cash amount received." });
  }
  if (!Array.isArray(requestedItems) || requestedItems.length === 0 || requestedItems.length > 30) {
    return res.status(400).json({ error: "Add between 1 and 30 products to your order." });
  }

  const quantities = new Map();
  for (const item of requestedItems) {
    const productId = typeof item?.productId === "string" ? item.productId.trim() : "";
    const quantity = Number(item?.quantity);
    if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ error: "Each order item needs a product ID and a quantity from 1 to 99." });
    }
    quantities.set(productId, (quantities.get(productId) || 0) + quantity);
  }
  if ([...quantities.values()].some((quantity) => quantity > 99)) {
    return res.status(400).json({ error: "An order can include no more than 99 units of each product." });
  }

  const reserved = [];
  try {
    const items = [];
    for (const [productId, quantity] of quantities) {
      const product = await Product.findOneAndUpdate(
        { productId, quantity: { $gte: quantity } },
        { $inc: { quantity: -quantity } },
        { new: true }
      );
      if (!product) {
        await restoreReservedStock(reserved);
        return res.status(409).json({ error: `There is not enough stock for ${productId}. Refresh the catalog and try again.` });
      }
      reserved.push({ _id: product._id, quantity });
      items.push({ productId: product.productId, name: product.name, emoji: product.emoji, price: product.price, quantity });
    }
    const total = Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
    if (paymentMethod === "Cash" && requestedCash < total) {
      await restoreReservedStock(reserved);
      return res.status(400).json({ error: "Cash received must cover the amount due." });
    }
    const order = await Order.create({
      customer: req.user._id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      items,
      total,
      paymentMethod
    });
    res.status(201).json({ order: orderForUser(order) });
  } catch (error) {
    if (reserved.length) {
      try {
        await restoreReservedStock(reserved);
      } catch (restoreError) {
        console.error("Could not restore product quantities after an order error:", restoreError.message);
      }
    }
    next(error);
  }
});

router.get("/orders/mine", requireRoles(["Customer"]), async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders: orders.map(orderForUser) });
  } catch (error) {
    next(error);
  }
});

router.get("/orders", requireRoles(staffRoles), async (req, res, next) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 }).limit(200);
    res.json({ orders: orders.map(orderForUser) });
  } catch (error) {
    next(error);
  }
});

router.patch("/orders/:orderId/status", requireRoles(staffRoles), async (req, res, next) => {
  const nextStatus = req.body?.status;
  const transitions = { Placed: "Processing", Processing: "Ready", Ready: "Completed" };
  if (!Object.prototype.hasOwnProperty.call(transitions, req.body?.currentStatus) || transitions[req.body.currentStatus] !== nextStatus) {
    return res.status(400).json({ error: "That order status transition is not allowed." });
  }
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.orderId, status: req.body.currentStatus },
      { $set: { status: nextStatus } },
      { new: true }
    );
    if (!order) return res.status(409).json({ error: "The order has changed. Refresh the orders list and try again." });
    res.json({ order: orderForUser(order) });
  } catch (error) {
    next(error);
  }
});

router.patch("/orders/:orderId/payment", requireRoles(staffRoles), async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.orderId)) return res.status(404).json({ error: "Order not found." });
  if (req.body?.paymentStatus !== "Paid") return res.status(400).json({ error: "Payment can only be confirmed as paid." });

  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.orderId, status: "Completed", paymentStatus: { $ne: "Paid" } },
      { $set: { paymentStatus: "Paid" } },
      { returnDocument: "after", runValidators: true }
    );
    if (order) return res.json({ order: orderForUser(order) });

    const existing = await Order.findById(req.params.orderId);
    if (!existing) return res.status(404).json({ error: "Order not found." });
    if (existing.paymentStatus === "Paid") return res.json({ order: orderForUser(existing) });
    return res.status(409).json({ error: "Complete the delivery before confirming cash payment." });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
