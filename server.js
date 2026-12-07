const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const connectDB = require("./config/db");
const { router: authRouter, findAuthenticatedUser } = require("./routes/auth");
const storeRouter = require("./routes/store");

dotenv.config();

const app = express();
const publicDirectory = path.join(__dirname, "public");
const PORT = process.env.PORT || 5000;

app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));
app.use("/api/auth", authRouter);
app.use("/api/store", storeRouter);

app.get("/api/test", (req, res) => {
  res.json({ message: "Mini Mart API is working!" });
});

app.get("/login.html", async (req, res, next) => {
  try {
    if (await findAuthenticatedUser(req, res)) return res.redirect("/");
    res.sendFile(path.join(publicDirectory, "login.html"));
  } catch (error) {
    next(error);
  }
});

app.get(["/", "/index.html"], async (req, res, next) => {
  try {
    const user = await findAuthenticatedUser(req, res);
    if (!user) return res.redirect("/login.html");
    if (user.role === "Customer") return res.redirect("/customer.html");
    res.sendFile(path.join(publicDirectory, "index.html"));
  } catch (error) {
    next(error);
  }
});

app.get("/customer.html", async (req, res, next) => {
  try {
    const user = await findAuthenticatedUser(req, res);
    if (!user) return res.redirect("/login.html");
    if (user.role !== "Customer") return res.redirect("/");
    res.sendFile(path.join(publicDirectory, "customer.html"));
  } catch (error) {
    next(error);
  }
});

app.use(express.static(publicDirectory, { index: false }));

app.use((error, req, res, next) => {
  console.error("Request failed:", error.name || "Error", error.message || "");
  if (res.headersSent) return next(error);
  res.status(500).json({ error: "The server could not complete that request." });
});

async function startServer() {
  if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32) {
    throw new Error("Set JWT_SECRET to a random value of at least 32 bytes.");
  }
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exitCode = 1;
});
