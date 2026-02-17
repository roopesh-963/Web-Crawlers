const express = require("express");
const cors = require("cors");
const { FRONTEND_ORIGIN, UPLOADS_DIR } = require("./config");
const { attachUser, requireAuth } = require("./middleware/auth");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const resourceRoutes = require("./routes/resources");
const socialRoutes = require("./routes/social");

const app = express();

app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(attachUser);
app.use("/uploads", express.static(UPLOADS_DIR));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "campusshare-backend" });
});

app.get("/", (_req, res) => {
  res.json({
    ok: true,
    message: "CampusShare backend is running",
    frontend: FRONTEND_ORIGIN,
    health: "/api/health",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", requireAuth, userRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/social", socialRoutes);

app.use((err, _req, res, _next) => {
  if (err && err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "File too large. Max 50MB." });
  }
  const message = err?.message || "Internal server error";
  return res.status(500).json({ message });
});

module.exports = app;
