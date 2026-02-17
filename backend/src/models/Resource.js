const { mongoose } = require("../mongo");

const UploadedBySchema = new mongoose.Schema(
  {
    id: String,
    name: String,
    college: String,
    avatar: String,
    department: String,
    role: String,
    followers: Number,
    following: Number,
  },
  { _id: false }
);

const ResourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    semester: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
    yearBatch: { type: String, required: true, trim: true },
    branch: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    privacy: { type: String, enum: ["public", "private"], default: "public" },
    section: { type: String, enum: ["academic", "social"], default: "academic" },
    tags: { type: [String], default: [] },
    uploadedBy: { type: UploadedBySchema, required: true },
    uploaderCollege: { type: String, required: true, trim: true },
    uploadedAt: { type: String, default: "Just now" },
    createdAtMs: { type: Number, default: Date.now },
    downloads: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    fileType: { type: String, default: "" },
    fileSize: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Resource || mongoose.model("Resource", ResourceSchema);
