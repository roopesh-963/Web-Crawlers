const express = require("express");
const User = require("../models/User");
const { sanitizeUser } = require("../utils/serialize");

const router = express.Router();

router.get("/me", (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  return res.json({ user: sanitizeUser(req.user) });
});

router.put("/me", async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const updates = req.body || {};
  const allowed = ["name", "college", "department", "semester", "year", "bio", "avatar"];
  const payload = {};
  for (const key of allowed) {
    if (key in updates) payload[key] = String(updates[key] ?? "").trim();
  }

  const user = await User.findByIdAndUpdate(req.user._id, payload, { new: true });
  if (!user) return res.status(404).json({ message: "User not found" });
  return res.json({ user: sanitizeUser(user) });
});

module.exports = router;
