const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const SocialPost = require("../models/SocialPost");
const { UPLOADS_DIR } = require("../config");

const router = express.Router();

const SOCIAL_UPLOADS_DIR = path.join(UPLOADS_DIR, "social-posts");

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      if (!fs.existsSync(SOCIAL_UPLOADS_DIR)) {
        fs.mkdirSync(SOCIAL_UPLOADS_DIR, { recursive: true });
      }
      cb(null, SOCIAL_UPLOADS_DIR);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || "");
      cb(null, `post-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    },
  }),
  limits: { fileSize: 50 * 1024 * 1024, files: 8 },
});

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.round(Math.random() * 1e9)}`;
}

function normalizeAuthor(user) {
  return {
    id: String(user?._id || user?.id || ""),
    name: user?.name || "Unknown user",
    avatar: user?.avatar || "",
    college: user?.college || "",
    department: user?.department || "",
    role: user?.role || "student",
    followers: user?.followers || 0,
    following: user?.following || 0,
  };
}

function countComments(post) {
  return (post.commentsData || []).reduce(
    (sum, comment) => sum + 1 + (comment.replies || []).length,
    0
  );
}

function serializeSocialPost(postDoc) {
  const post = postDoc.toObject ? postDoc.toObject() : postDoc;
  const { _id, __v, ...rest } = post;
  return {
    id: String(_id),
    ...rest,
    comments: countComments(post),
    createdAt: new Date(post.createdAtMs || Date.now()).toISOString(),
  };
}

function cleanupFiles(files) {
  for (const file of files) {
    if (file?.path && fs.existsSync(file.path)) {
      try {
        fs.unlinkSync(file.path);
      } catch {
        // ignore cleanup failures
      }
    }
  }
}

router.get("/posts", async (_req, res) => {
  const posts = await SocialPost.find({}).sort({ createdAtMs: -1 }).lean();
  return res.json({ posts: posts.map(serializeSocialPost) });
});

router.post(
  "/posts",
  upload.fields([
    { name: "media", maxCount: 4 },
    { name: "files", maxCount: 4 },
  ]),
  async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const content = String(req.body?.content || "").trim();
    const mediaFiles = Array.isArray(req.files?.media) ? req.files.media : [];
    const attachmentFiles = Array.isArray(req.files?.files) ? req.files.files : [];

    if (!content && mediaFiles.length === 0 && attachmentFiles.length === 0) {
      return res.status(400).json({ message: "Post content or attachment is required" });
    }

    const media = [];
    for (const file of mediaFiles) {
      const mimeType = String(file.mimetype || "");
      const isImage = mimeType.startsWith("image/");
      const isVideo = mimeType.startsWith("video/");
      if (!isImage && !isVideo) {
        cleanupFiles([...mediaFiles, ...attachmentFiles]);
        return res.status(400).json({ message: "Only image/video files are allowed in media" });
      }

      media.push({
        url: `/uploads/social-posts/${file.filename}`,
        type: isVideo ? "video" : "image",
        mimeType,
        fileName: file.originalname || "",
        filePath: file.filename,
        fileSize: file.size || 0,
      });
    }

    const attachments = attachmentFiles.map((file) => ({
      url: `/uploads/social-posts/${file.filename}`,
      mimeType: String(file.mimetype || ""),
      fileName: file.originalname || "",
      filePath: file.filename,
      fileSize: file.size || 0,
    }));

    const created = await SocialPost.create({
      content,
      media,
      attachments,
      commentsData: [],
      author: normalizeAuthor(req.user),
      createdAtMs: Date.now(),
      likes: 0,
      comments: 0,
      shares: 0,
    });

    return res.status(201).json({ post: serializeSocialPost(created) });
  }
);

router.post("/posts/:id/comments", async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const content = String(req.body?.content || "").trim();
  if (!content) return res.status(400).json({ message: "Comment cannot be empty" });

  const post = await SocialPost.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });

  post.commentsData.push({
    id: uid("comment"),
    author: normalizeAuthor(req.user),
    content,
    createdAtMs: Date.now(),
    likes: 0,
    replies: [],
  });
  post.comments = countComments(post);
  await post.save();

  return res.status(201).json({ post: serializeSocialPost(post) });
});

router.post("/posts/:id/comments/:commentId/replies", async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const content = String(req.body?.content || "").trim();
  if (!content) return res.status(400).json({ message: "Reply cannot be empty" });

  const post = await SocialPost.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });

  const comment = (post.commentsData || []).find((item) => item.id === req.params.commentId);
  if (!comment) return res.status(404).json({ message: "Comment not found" });

  comment.replies.push({
    id: uid("reply"),
    author: normalizeAuthor(req.user),
    content,
    createdAtMs: Date.now(),
    likes: 0,
  });

  post.comments = countComments(post);
  await post.save();

  return res.status(201).json({ post: serializeSocialPost(post) });
});

module.exports = router;
