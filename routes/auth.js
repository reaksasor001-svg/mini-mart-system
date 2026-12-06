const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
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
    if (await User.exists({})) return res.status(409).json({ error: "Store setup is complete. Sign in with your account." });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash, role: "Owner" });
    setSessionCookie(res, user._id);
    res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "Store setup has already been completed." });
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
    next(error);
  }
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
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

router.post("/logout", (req, res) => {
  clearSessionCookie(res);
  res.status(204).end();
});

module.exports = { router, requireAuth, findAuthenticatedUser };
