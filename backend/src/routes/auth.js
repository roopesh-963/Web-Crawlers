const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config");
const User = require("../models/User");
const { sanitizeUser } = require("../utils/serialize");

const router = express.Router();

router.post("/register", async (req, res) => {
  const {
    name,
    email,
    password,
    college,
    department,
    semester,
    year,
    bio,
    profilePicture,
    role = "student",
  } = req.body || {};

  if (!name || !email || !password || !college || !department || !semester) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const exists = await User.exists({ email: normalizedEmail });
  if (exists) return res.status(409).json({ message: "Email already registered" });

  const passwordHash = await bcrypt.hash(String(password), 10);
  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash,
    college: String(college).trim(),
    department: String(department).trim(),
    semester: String(semester).trim(),
    year: year ? String(year).trim() : "",
    bio: bio ? String(bio).trim() : "",
    avatar:
      profilePicture ||
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
    role: role === "teacher" || role === "admin" ? role : "student",
    followers: 0,
    following: 0,
  });

  const token = jwt.sign({ userId: String(user._id) }, JWT_SECRET, { expiresIn: "7d" });
  return res.status(201).json({ token, user: sanitizeUser(user) });
});

router.post("/login", async (req, res) => {
  const { email, password, role } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  if (role && user.role !== role) {
    return res.status(401).json({ message: "Invalid role for this account" });
  }

  const ok = await bcrypt.compare(String(password), user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const token = jwt.sign({ userId: String(user._id) }, JWT_SECRET, { expiresIn: "7d" });
  return res.json({ token, user: sanitizeUser(user) });
});

router.get("/me", (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  return res.json({ user: sanitizeUser(req.user) });
});

module.exports = router;
