const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, unique: true },
  passwordHash: { type: String, required: true, select: false },
<<<<<<< HEAD
  role: { type: String, enum: ["Admin", "Manager", "Staff", "Customer"], required: true, default: "Admin" }
=======
  role: { type: String, enum: ["Admin", "Owner", "Manager", "Staff", "Customer"], required: true, default: "Owner" }
>>>>>>> 443603e8e0295046398a75a00e0f4e434bcd27d0
}, { timestamps: true });

userSchema.index({ role: 1 }, { unique: true, partialFilterExpression: { role: "Admin" }, name: "admin_role_unique" });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
