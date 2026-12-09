const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, unique: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["Admin", "Manager", "Staff", "Customer"], required: true, default: "Admin" }
}, { timestamps: true });

userSchema.index({ role: 1 }, { unique: true, partialFilterExpression: { role: "Admin" }, name: "admin_role_unique" });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
