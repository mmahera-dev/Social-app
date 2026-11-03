import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    caption: { type: String, default: "", trim: true, maxlength: 2200 },
    mediaUrl: { type: String, default: "", maxlength: 2048 },
    mediaType: { type: String, enum: ["image", "video", "none"], default: "none" },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    comments: { type: [commentSchema], default: [] },
    hashtags: [{ type: String, lowercase: true, trim: true }],
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });
postSchema.index({ hashtags: 1, createdAt: -1 });

export default mongoose.model("Post", postSchema);
