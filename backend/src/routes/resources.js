const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const Resource = require("../models/Resource");
const Review = require("../models/Review");
const { UPLOADS_DIR } = require("../config");
const { serializeResource } = require("../utils/serialize");

const router = express.Router();

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || "");
      cb(null, `res-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    },
  }),
  limits: { fileSize: 50 * 1024 * 1024 },
});

function canAccess(resource, user) {
  if ((resource.privacy || "public") === "public") return true;
  if (!user) return false;
  return (
    String(resource.uploaderCollege || "").toLowerCase() ===
    String(user.college || "").toLowerCase()
  );
}

async function getStatsMap(resourceIds) {
  if (!resourceIds.length) return new Map();
  const stats = await Review.aggregate([
    { $match: { resourceId: { $in: resourceIds } } },
    {
      $group: {
        _id: "$resourceId",
        averageRating: { $avg: "$rating" },
        reviewsCount: { $sum: 1 },
      },
    },
  ]);
  return new Map(
    stats.map((item) => [
      item._id,
      { averageRating: Number(item.averageRating || 0), reviewsCount: item.reviewsCount || 0 },
    ])
  );
}

router.post("/", upload.single("file"), async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  if (!req.file) return res.status(400).json({ message: "File is required" });

  const {
    title,
    subject,
    semester,
    type,
    yearBatch,
    branch,
    description = "",
    privacy = "public",
    tags = "",
    section = "academic",
  } = req.body || {};

  if (!title || !subject || !semester || !type || !yearBatch || !branch) {
    return res.status(400).json({ message: "Missing required resource fields" });
  }

  const created = await Resource.create({
    title: String(title).trim(),
    subject: String(subject).trim(),
    semester: String(semester).trim(),
    type: String(type).trim(),
    yearBatch: String(yearBatch).trim(),
    branch: String(branch).trim(),
    description: String(description).trim(),
    privacy: privacy === "private" ? "private" : "public",
    section: section === "social" ? "social" : "academic",
    tags: String(tags)
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    uploadedBy: {
      id: String(req.user._id),
      name: req.user.name,
      college: req.user.college,
      avatar: req.user.avatar,
      department: req.user.department,
      role: req.user.role,
      followers: req.user.followers || 0,
      following: req.user.following || 0,
    },
    uploaderCollege: req.user.college,
    uploadedAt: "Just now",
    createdAtMs: Date.now(),
    downloads: 0,
    likes: 0,
    comments: 0,
    fileName: req.file.originalname,
    filePath: req.file.filename,
    fileType: req.file.mimetype,
    fileSize: req.file.size,
  });

  return res.status(201).json({ resource: serializeResource(created) });
});

router.get("/", async (req, res) => {
  const {
    query = "",
    subject,
    semester,
    type,
    branch,
    yearBatch,
    privacy,
    sort = "latest",
    section,
  } = req.query || {};

  const mongoFilter = {};
  if (section) mongoFilter.section = section;
  if (subject && subject !== "all") mongoFilter.subject = new RegExp(`^${subject}$`, "i");
  if (semester && semester !== "all") mongoFilter.semester = new RegExp(`^${semester}$`, "i");
  if (type && type !== "all") mongoFilter.type = new RegExp(`^${type}$`, "i");
  if (branch && branch !== "all") mongoFilter.branch = new RegExp(`^${branch}$`, "i");
  if (yearBatch && yearBatch !== "all") mongoFilter.yearBatch = new RegExp(`^${yearBatch}$`, "i");
  if (privacy && privacy !== "all") mongoFilter.privacy = privacy;

  let resources = await Resource.find(mongoFilter).lean();
  resources = resources.filter((resource) => canAccess(resource, req.user));

  const q = String(query).trim().toLowerCase();
  if (q) {
    resources = resources.filter((resource) => {
      const haystack = [
        resource.title,
        resource.subject,
        resource.description,
        (resource.tags || []).join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  const ids = resources.map((r) => String(r._id));
  const statsMap = await getStatsMap(ids);
  let mapped = resources.map((resource) =>
    serializeResource(resource, statsMap.get(String(resource._id)))
  );

  if (sort === "highest-rated") {
    mapped.sort((a, b) => b.averageRating - a.averageRating);
  } else if (sort === "most-popular") {
    mapped.sort((a, b) => b.downloads - a.downloads);
  } else {
    mapped.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
  }

  return res.json({ resources: mapped });
});

router.get("/:id", async (req, res) => {
  const resource = await Resource.findById(req.params.id).lean();
  if (!resource) return res.status(404).json({ message: "Resource not found" });
  if (!canAccess(resource, req.user)) {
    return res.status(403).json({ message: "Not allowed to access this private resource" });
  }
  const statsMap = await getStatsMap([String(resource._id)]);
  return res.json({ resource: serializeResource(resource, statsMap.get(String(resource._id))) });
});

router.put("/:id", async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const resource = await Resource.findById(req.params.id);
  if (!resource) return res.status(404).json({ message: "Resource not found" });
  if (String(resource.uploadedBy.id) !== String(req.user._id)) {
    return res.status(403).json({ message: "Only owner can edit this resource" });
  }

  const payload = req.body || {};
  const editable = [
    "title",
    "subject",
    "semester",
    "type",
    "yearBatch",
    "branch",
    "description",
    "privacy",
    "section",
  ];
  for (const field of editable) {
    if (field in payload) resource[field] = payload[field];
  }
  if ("tags" in payload) {
    resource.tags = Array.isArray(payload.tags)
      ? payload.tags
      : String(payload.tags)
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean);
  }

  await resource.save();
  const statsMap = await getStatsMap([String(resource._id)]);
  return res.json({ resource: serializeResource(resource, statsMap.get(String(resource._id))) });
});

router.delete("/:id", async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const resource = await Resource.findById(req.params.id);
  if (!resource) return res.status(404).json({ message: "Resource not found" });
  if (String(resource.uploadedBy.id) !== String(req.user._id)) {
    return res.status(403).json({ message: "Only owner can delete this resource" });
  }

  const filePath = resource.filePath;
  await Review.deleteMany({ resourceId: String(resource._id) });
  await Resource.deleteOne({ _id: resource._id });

  if (filePath) {
    const fullPath = path.join(UPLOADS_DIR, filePath);
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
  }
  return res.json({ ok: true });
});

router.get("/:id/download", async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) return res.status(404).json({ message: "Resource not found" });
  if (!canAccess(resource, req.user)) {
    return res.status(403).json({ message: "Not allowed to download private resource" });
  }

  const fullPath = path.join(UPLOADS_DIR, resource.filePath || "");
  if (!resource.filePath || !fs.existsSync(fullPath)) {
    return res.status(404).json({ message: "File not found on server" });
  }

  resource.downloads = Number(resource.downloads || 0) + 1;
  await resource.save();
  return res.download(fullPath, resource.fileName || "resource-file");
});

router.get("/:id/reviews", async (req, res) => {
  const resource = await Resource.findById(req.params.id).lean();
  if (!resource) return res.status(404).json({ message: "Resource not found" });
  if (!canAccess(resource, req.user)) {
    return res.status(403).json({ message: "Not allowed to view private resource reviews" });
  }

  const reviews = await Review.find({ resourceId: String(resource._id) }).sort({ updatedAtMs: -1 }).lean();
  const statsMap = await getStatsMap([String(resource._id)]);
  const stats = statsMap.get(String(resource._id)) || { averageRating: 0, reviewsCount: 0 };
  return res.json({ reviews, ...stats });
});

router.post("/:id/reviews", async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { rating, review = "" } = req.body || {};
  const numeric = Number(rating);
  if (!numeric || numeric < 1 || numeric > 5) {
    return res.status(400).json({ message: "Rating must be 1 to 5" });
  }

  const resource = await Resource.findById(req.params.id).lean();
  if (!resource) return res.status(404).json({ message: "Resource not found" });
  if (!canAccess(resource, req.user)) {
    return res.status(403).json({ message: "Not allowed to review this private resource" });
  }

  await Review.findOneAndUpdate(
    { resourceId: String(resource._id), userId: String(req.user._id) },
    {
      resourceId: String(resource._id),
      userId: String(req.user._id),
      userName: req.user.name,
      rating: numeric,
      review: String(review).trim(),
      updatedAtMs: Date.now(),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const statsMap = await getStatsMap([String(resource._id)]);
  const stats = statsMap.get(String(resource._id)) || { averageRating: 0, reviewsCount: 0 };
  return res.json({ ok: true, ...stats });
});

module.exports = router;
