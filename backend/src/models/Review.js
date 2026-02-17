const { mongoose } = require("../mongo");

const ReviewSchema = new mongoose.Schema(
  {
    resourceId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    review: { type: String, default: "" },
    updatedAtMs: { type: Number, default: Date.now },
  },
  { timestamps: true }
);

ReviewSchema.index({ resourceId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.models.Review || mongoose.model("Review", ReviewSchema);
