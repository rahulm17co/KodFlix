const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9._]{3,30}$/;
const PHONE_RE = /^[0-9+\-\s()]{7,20}$/;
const DUMMY_HASH =
  "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";

function cookieOptions() {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    path: "/",
  };
}

function publicUser(row) {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role || "user",
  };
}

function sendDbError(res, err) {
  console.error("Database error:", err.code || err.message);

  if (err.code === "ER_DUP_ENTRY") {
    return res.status(409).json({ message: "Username or email is already registered" });
  }

  if (err.code === "ER_NO_SUCH_TABLE") {
    return res.status(500).json({
      message: "Users table not found. Run schema.sql on your Aiven database.",
    });
  }

  const unavailable = new Set([
    "ENOTFOUND",
    "ECONNREFUSED",
    "ETIMEDOUT",
    "EAI_AGAIN",
    "PROTOCOL_CONNECTION_LOST",
    "ER_ACCESS_DENIED_ERROR",
    "ER_BAD_DB_ERROR",
    "HANDSHAKE_SSL_ERROR",
  ]);

  if (unavailable.has(err.code)) {
    return res.status(503).json({
      message:
        "Database is unavailable. Check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and DB_NAME.",
    });
  }

  return res.status(500).json({ message: "Something went wrong. Please try again." });
}

router.post("/register", async (req, res) => {
  try {
    const username = String((req.body && req.body.username) || "").trim();
    const email = String((req.body && req.body.email) || "").trim().toLowerCase();
    const password = String((req.body && req.body.password) || "");
    const phoneRaw = String((req.body && req.body.phone) || "").trim();
    const phone = phoneRaw || null;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Username, email, and password are required" });
    }
    if (!USERNAME_RE.test(username)) {
      return res.status(400).json({
        message: "Username can use letters, numbers, dots, and underscores (3–30 characters)",
      });
    }
    if (!EMAIL_RE.test(email) || email.length > 255) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }
    if (password.length < 6 || password.length > 72) {
      return res.status(400).json({ message: "Password must be between 6 and 72 characters" });
    }
    if (phone && !PHONE_RE.test(phone)) {
      return res.status(400).json({ message: "Enter a valid phone number" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      "INSERT INTO users (username, email, password, phone) VALUES (?, ?, ?, ?)",
      [username, email, hashed, phone]
    );

    return res.status(201).json({
      message: "Account created",
      user: {
        id: result.insertId,
        username,
        email,
        role: "user",
      },
    });
  } catch (err) {
    return sendDbError(res, err);
  }
});

router.post("/login", async (req, res) => {
  try {
    const identifier = String((req.body && (req.body.email || req.body.username)) || "")
      .trim()
      .toLowerCase();
    const password = String((req.body && req.body.password) || "");

    if (!identifier || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "Server auth is not configured" });
    }

    const [rows] = await pool.execute(
      "SELECT id, username, email, password, role FROM users WHERE email = ? OR username = ? LIMIT 1",
      [identifier, identifier]
    );

    const user = rows[0];
    const hash = user ? user.password : DUMMY_HASH;
    const match = await bcrypt.compare(password, hash);

    if (!user || !match) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role || "user",
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("token", token, {
      ...cookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Logged in",
      user: publicUser(user),
    });
  } catch (err) {
    return sendDbError(res, err);
  }
});

router.get("/verify", authMiddleware, (req, res) => {
  return res.status(200).json({ user: req.user });
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", cookieOptions());
  return res.status(200).json({ message: "Logged out" });
});

module.exports = router;
