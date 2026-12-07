const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

const router = express.Router();
const SESSION_COOKIE = "minimart_session";
const SESSION_SECONDS = 8 * 60 * 60;

const publicUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role
});

function readSessionCookie(req) {
  const cookie = (req.headers.cookie || "").split(";").map((part) => part.trim()).find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  return cookie ? cookie.slice(SESSION_COOKIE.length + 1) : "";
}

function setSessionCookie(res, userId) {
  const token = jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, { expiresIn: SESSION_SECONDS });
  const attributes = [`${SESSION_COOKIE}=${token}`, "HttpOnly", "SameSite=Lax", "Path=/", `Max-Age=${SESSION_SECONDS}`];
  if (process.env.NODE_ENV === "production") attributes.push("Secure");
  res.setHeader("Set-Cookie", attributes.join("; "));
}

function clearSessionCookie(res) {
  const attributes = [`${SESSION_COOKIE}=`, "HttpOnly", "SameSite=Lax", "Path=/", "Max-Age=0"];
  if (process.env.NODE_ENV === "production") attributes.push("Secure");
  res.setHeader("Set-Cookie", attributes.join("; "));
}

async function findAuthenticatedUser(req, res) {
  const token = readSessionCookie(req);
  if (!token) return null;

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (!(error instanceof jwt.JsonWebTokenError)) throw error;
    clearSessionCookie(res);
    return null;
  }

  if (!payload || typeof payload !== "object" || typeof payload.sub !== "string") {
    clearSessionCookie(res);
    return null;
  }

  const user = await User.findById(payload.sub).select("name email role");
  if (!user) clearSessionCookie(res);
  return user;
}

async function requireAuth(req, res, next) {
  try {
    const user = await findAuthenticatedUser(req, res);
    if (!user) return res.status(401).json({ error: "Please sign in to continue." });
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

function validateCredentials(name, email, password) {
  if (name.length < 2 || name.length > 80) return "Enter a name between 2 and 80 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return "Enter a valid email address.";
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) return "Password must be 8-72 bytes long.";
  return "";
}

function requireAccountManager(req, res, next) {
  if (!["Owner", "Admin"].includes(req.user.role)) return res.status(403).json({ error: "Only the Owner or Admin can manage all accounts." });
  next();
}

router.get("/setup-status", async (req, res, next) => {
  try {
    res.json({ setupRequired: !(await User.exists({})) });
  } catch (error) {
    next(error);
  }
});

router.post("/register", async (req, res, next) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const validationError = validateCredentials(name, email, password);
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    const setupRequired = !(await User.exists({}));
    const role = setupRequired ? "Owner" : "Customer";
    const passwordHash = await bcrypt.hash(password, 12);
    let user;
    try {
      user = await User.create({ name, email, passwordHash, role });
    } catch (error) {
      if (role !== "Owner" || error.code !== 11000 || !error.keyPattern?.role) throw error;
      user = await User.create({ name, email, passwordHash, role: "Customer" });
    }
    setSessionCookie(res, user._id);
    res.status(201).json({
      user: publicUser(user),
      ...(user.role === "Customer" ? { message: "Customer account created. Browse products and place cash-on-delivery orders." } : {})
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "That email is already in use." });
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!email || !password) return res.status(400).json({ error: "Enter your email and password." });

  try {
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: "Email or password is incorrect." });
    }
    setSessionCookie(res, user._id);
    res.json({ user: publicUser(user) });
  } catch (error) {
    console.error("Login failed:", error && error.stack ? error.stack : error);
    next(error);
  }
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.get("/users", requireAuth, async (req, res, next) => {
  if (!["Owner", "Admin", "Staff"].includes(req.user.role)) return res.status(403).json({ error: "Your account cannot view team accounts." });
  try {
    const filter = req.user.role === "Admin"
      ? {}
      : req.user.role === "Owner"
        ? { role: { $in: ["Admin", "Manager", "Staff"] } }
        : { role: "Staff" };
    const users = await User.find(filter).select("name email role createdAt").sort({ createdAt: 1 });
    res.json({ users: users.map(publicUser) });
  } catch (error) {
    next(error);
  }
});

router.post("/users", requireAuth, async (req, res, next) => {
  if (!["Owner", "Admin", "Staff"].includes(req.user.role)) return res.status(403).json({ error: "Your account cannot create team accounts." });
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const role = typeof req.body?.role === "string" ? req.body.role : "";
  const validationError = validateCredentials(name, email, password);
  if (validationError) return res.status(400).json({ error: validationError });
  const allowedRoles = req.user.role === "Admin"
    ? ["Admin", "Owner", "Manager", "Staff", "Customer"]
    : req.user.role === "Owner"
      ? ["Admin", "Manager", "Staff"]
      : ["Staff"];
  if (!allowedRoles.includes(role)) return res.status(400).json({ error: req.user.role === "Staff" ? "Staff can create Staff accounts only." : "Choose a role you are allowed to create." });

  try {
    const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12), role });
    res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "That email is already in use, or an Owner account already exists." });
    next(error);
  }
});

router.patch("/users/:userId", requireAuth, requireAccountManager, async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.userId)) return res.status(404).json({ error: "Team account not found." });

  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const role = typeof req.body?.role === "string" ? req.body.role : "";
  const passwordProvided = Object.prototype.hasOwnProperty.call(req.body || {}, "password");
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Enter a name between 2 and 80 characters." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return res.status(400).json({ error: "Enter a valid email address." });
  const allowedRoles = req.user.role === "Admin"
    ? ["Admin", "Owner", "Manager", "Staff", "Customer"]
    : ["Admin", "Manager", "Staff"];
  if (!allowedRoles.includes(role)) return res.status(400).json({ error: "Choose a role you are allowed to assign." });
  if (passwordProvided && password && (password.length < 8 || Buffer.byteLength(password, "utf8") > 72)) {
    return res.status(400).json({ error: "Password must be 8-72 bytes long." });
  }
  if (passwordProvided && !password) return res.status(400).json({ error: "Enter a new password or leave the field blank." });

  try {
    const filter = req.user.role === "Admin"
      ? { _id: req.params.userId }
      : { _id: req.params.userId, role: { $in: ["Admin", "Manager", "Staff"] } };
    const user = await User.findOne(filter);
    if (!user) return res.status(404).json({ error: "Team account not found." });
    if (user.role === "Admin" && role !== "Admin" && await User.countDocuments({ role: "Admin" }) <= 1) {
      return res.status(409).json({ error: "Create another Admin before changing the last Admin's role." });
    }
    user.name = name;
    user.email = email;
    user.role = role;
    if (passwordProvided) user.passwordHash = await bcrypt.hash(password, 12);
    await user.save();
    res.json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "That email is already in use, or an Owner account already exists." });
    next(error);
  }
});

router.delete("/users/:userId", requireAuth, requireAccountManager, async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.userId)) return res.status(404).json({ error: "Team account not found." });

  try {
    const filter = req.user.role === "Admin"
      ? { _id: req.params.userId }
      : { _id: req.params.userId, role: { $in: ["Admin", "Manager", "Staff"] } };
    const user = await User.findOne(filter);
    if (!user) return res.status(404).json({ error: "Team account not found." });
    if (String(user._id) === String(req.user._id)) return res.status(400).json({ error: "You cannot remove the Admin account you are currently using." });
    if (user.role === "Admin" && await User.countDocuments({ role: "Admin" }) <= 1) {
      return res.status(409).json({ error: "Create another Admin before removing the last Admin account." });
    }
    await user.deleteOne();
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

router.patch("/profile", requireAuth, async (req, res, next) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Enter a name between 2 and 80 characters." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return res.status(400).json({ error: "Enter a valid email address." });

  try {
    req.user.name = name;
    req.user.email = email;
    await req.user.save();
    res.json({ user: publicUser(req.user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "That email address is already in use." });
    next(error);
  }
});

router.patch("/password", requireAuth, async (req, res, next) => {
  const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
  const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
  if (!currentPassword) return res.status(400).json({ error: "Enter your current password." });
  if (newPassword.length < 8 || Buffer.byteLength(newPassword, "utf8") > 72) {
    return res.status(400).json({ error: "New password must be 8-72 bytes long." });
  }

  try {
    const user = await User.findById(req.user._id).select("+passwordHash");
    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(400).json({ error: "Your current password is incorrect." });
    }
    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();
    res.json({ message: "Password changed." });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", (req, res) => {
  clearSessionCookie(res);
  res.status(204).end();
});

module.exports = { router, requireAuth, findAuthenticatedUser };
