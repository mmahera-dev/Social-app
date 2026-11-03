import { Router } from "express";
import { z } from "zod";
import Post from "../models/Post.js";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const safeUrl = z.string().trim().max(2048).url().refine((value) => /^https?:\/\//i.test(value)).or(z.literal(""));
const postSchema = z.object({
  caption: z.string().trim().max(2200).default(""),
  mediaUrl: safeUrl.default(""),
  mediaType: z.enum(["image", "video", "none"]).default("none"),
}).refine((value) => value.caption.length > 0 || value.mediaUrl.length > 0, {
  message: "Add a caption or a media link to share a post.",
});
const commentSchema = z.object({ text: z.string().trim().min(1).max(500) });

router.get("/", requireAuth, async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = 20;
  const posts = await Post.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)
    .populate("author", "fullName username avatarUrl")
    .populate("comments.author", "fullName username avatarUrl");
  res.json({ posts, page, hasMore: posts.length === limit });
});

router.get("/saved", requireAuth, async (req, res) => {
  const posts = await Post.find({ _id: { $in: req.user.bookmarks } }).sort({ createdAt: -1 })
    .populate("author", "fullName username avatarUrl")
    .populate("comments.author", "fullName username avatarUrl");
  res.json({ posts });
});

router.post("/", requireAuth, async (req, res) => {
  const parsed = postSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const hashtags = [...parsed.data.caption.matchAll(/#([a-z0-9_]+)/gi)].map((match) => match[1].toLowerCase());
  const post = await Post.create({ ...parsed.data, hashtags, author: req.user._id });
  await post.populate("author", "fullName username avatarUrl");
  res.status(201).json({ post });
});

router.get("/:id", requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id).populate("author", "fullName username avatarUrl").populate("comments.author", "fullName username avatarUrl");
  if (!post) return res.status(404).json({ error: "Post not found." });
  res.json({ post });
});

router.delete("/:id", requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found." });
  if (!post.author.equals(req.user._id) && req.user.role !== "admin") {
    return res.status(403).json({ error: "You can only delete your own posts." });
  }
  await Promise.all([
    post.deleteOne(),
    User.updateMany({ bookmarks: post._id }, { $pull: { bookmarks: post._id } }),
  ]);
  res.status(204).end();
});

router.post("/:id/like", requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found." });
  const alreadyLiked = post.likes.some((id) => id.equals(req.user._id));
  await Post.updateOne({ _id: post._id }, alreadyLiked
    ? { $pull: { likes: req.user._id } }
    : { $addToSet: { likes: req.user._id } });
  const updated = await Post.findById(post._id);
  res.json({ liked: !alreadyLiked, likesCount: updated.likes.length });
});

router.post("/:id/bookmark", requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id).select("_id");
  if (!post) return res.status(404).json({ error: "Post not found." });
  const saved = req.user.bookmarks.some((id) => id.equals(post._id));
  await User.updateOne({ _id: req.user._id }, saved
    ? { $pull: { bookmarks: post._id } }
    : { $addToSet: { bookmarks: post._id } });
  res.json({ saved: !saved });
});

router.post("/:id/comments", requireAuth, async (req, res) => {
  const parsed = commentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { author: req.user._id, text: parsed.data.text } } },
    { new: true, runValidators: true }
  ).populate("comments.author", "fullName username avatarUrl");
  if (!post) return res.status(404).json({ error: "Post not found." });
  res.status(201).json({ comments: post.comments });
});

router.delete("/:id/comments/:commentId", requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found." });
  const comment = post.comments.id(req.params.commentId);
  if (!comment) return res.status(404).json({ error: "Comment not found." });
  if (!comment.author.equals(req.user._id) && !post.author.equals(req.user._id) && req.user.role !== "admin") {
    return res.status(403).json({ error: "You cannot remove this comment." });
  }
  comment.deleteOne();
  await post.save();
  res.json({ comments: post.comments });
});

export default router;
