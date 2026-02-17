const { mongoose } = require("../mongo");

const AuthorSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    avatar: { type: String, default: "" },
    college: { type: String, default: "" },
    department: { type: String, default: "" },
    role: { type: String, enum: ["student", "teacher", "admin"], default: "student" },
    followers: { type: Number, default: 0 },
    following: { type: Number, default: 0 },
  },
  { _id: false }
);

const MediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    type: { type: String, enum: ["image", "video"], required: true },
    mimeType: { type: String, default: "" },
    fileName: { type: String, default: "" },
    filePath: { type: String, default: "" },
    fileSize: { type: Number, default: 0 },
  },
  { _id: false }
);

const AttachmentSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    mimeType: { type: String, default: "" },
    fileName: { type: String, default: "" },
    filePath: { type: String, default: "" },
    fileSize: { type: Number, default: 0 },
  },
  { _id: false }
);

const ReplySchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    author: { type: AuthorSchema, required: true },
    content: { type: String, required: true, trim: true },
    createdAtMs: { type: Number, default: Date.now },
    likes: { type: Number, default: 0 },
  },
  { _id: false }
);

const CommentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    author: { type: AuthorSchema, required: true },
    content: { type: String, required: true, trim: true },
    createdAtMs: { type: Number, default: Date.now },
    likes: { type: Number, default: 0 },
    replies: { type: [ReplySchema], default: [] },
  },
  { _id: false }
);

const SocialPostSchema = new mongoose.Schema(
  {
    content: { type: String, default: "", trim: true },
    author: { type: AuthorSchema, required: true },
    media: { type: [MediaSchema], default: [] },
    attachments: { type: [AttachmentSchema], default: [] },
    commentsData: { type: [CommentSchema], default: [] },
    createdAtMs: { type: Number, default: Date.now },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.models.SocialPost || mongoose.model("SocialPost", SocialPostSchema);
