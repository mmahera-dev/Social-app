import { Router } from "express";
import User from "../models/User.js";
import Post from "../models/Post.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/users", requireAuth, async (req, res) => {
  const query = String(req.query.q ?? "").trim().slice(0, 60);
  if (!query) return res.json({ users: [] });
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const users = await User.find({
    $or: [
      { username: { $regex: escaped, $options: "i" } },
      { fullName: { $regex: escaped, $options: "i" } },
    ],
  }).limit(12).select("fullName username bio avatarUrl followers");
  res.json({
    users: users.map((user) => ({
      id: user.id,
      fullName: user.fullName,
      username: user.username,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      followersCount: user.followers.length,
      isFollowing: user.followers.some((id) => id.equals(req.user._id)),
    })),
  });
});

router.get("/posts", requireAuth, async (req, res) => {
  const query = String(req.query.q ?? "").trim().slice(0, 100);
  if (!query) return res.json({ posts: [] });
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const posts = await Post.find({
    $or: [
      { caption: { $regex: escaped, $options: "i" } },
      { hashtags: query.replace(/^#/, "").toLowerCase() },
    ],
  }).sort({ createdAt: -1 }).limit(20)
    .populate("author", "fullName username avatarUrl")
    .populate("comments.author", "fullName username avatarUrl");
  res.json({ posts });
});

router.get("/hashtags", requireAuth, async (req, res) => {
  const query = String(req.query.q ?? "").trim().replace(/^#/, "").toLowerCase().slice(0, 60);
  if (!query) return res.json({ hashtags: [] });
  const hashtags = await Post.aggregate([
    { $unwind: "$hashtags" },
    { $match: { hashtags: { $regex: `^${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, $options: "i" } } },
    { $group: { _id: "$hashtags", postsCount: { $sum: 1 } } },
    { $sort: { postsCount: -1 } },
    { $limit: 10 },
  ]);
  res.json({ hashtags: hashtags.map(({ _id, postsCount }) => ({ name: _id, postsCount })) });
});

export default router;
