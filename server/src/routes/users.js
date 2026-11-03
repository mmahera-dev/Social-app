import { Router } from "express";
import { z } from "zod";
import User from "../models/User.js";
import Post from "../models/Post.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const safeUrl = z.string().trim().max(2048).url().refine((value) => /^https?:\/\//i.test(value)).or(z.literal(""));
const profileSchema = z.object({
  fullName: z.string().trim().min(1).max(60),
  bio: z.string().trim().max(160).default(""),
  avatarUrl: safeUrl.default(""),
});

function userView(user, viewerId) {
  return {
    id: user.id,
    fullName: user.fullName,
    username: user.username,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    followersCount: user.followers.length,
    followingCount: user.following.length,
    isFollowing: viewerId ? user.followers.some((id) => id.equals(viewerId)) : false,
    createdAt: user.createdAt,
  };
}

router.get("/suggested", requireAuth, async (req, res) => {
  const users = await User.find({
    _id: { $ne: req.user._id, $nin: req.user.following },
  }).sort({ createdAt: -1 }).limit(5);
  res.json({ users: users.map((user) => userView(user, req.user._id)) });
});

router.put("/me", requireAuth, async (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  Object.assign(req.user, parsed.data);
  await req.user.save();
  res.json({ user: userView(req.user, req.user._id) });
});

router.get("/:username", requireAuth, async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) return res.status(404).json({ error: "User not found." });
  const [posts, postsCount] = await Promise.all([
    Post.find({ author: user._id }).sort({ createdAt: -1 }).limit(30).populate("author", "fullName username avatarUrl"),
    Post.countDocuments({ author: user._id }),
  ]);
  res.json({ user: { ...userView(user, req.user._id), postsCount }, posts });
});

router.post("/:username/follow", requireAuth, async (req, res) => {
  const target = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!target) return res.status(404).json({ error: "User not found." });
  if (target._id.equals(req.user._id)) return res.status(400).json({ error: "You cannot follow yourself." });
  await Promise.all([
    User.updateOne({ _id: req.user._id }, { $addToSet: { following: target._id } }),
    User.updateOne({ _id: target._id }, { $addToSet: { followers: req.user._id } }),
  ]);
  const updated = await User.findById(target._id);
  res.json({ user: userView(updated, req.user._id) });
});

router.delete("/:username/follow", requireAuth, async (req, res) => {
  const target = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!target) return res.status(404).json({ error: "User not found." });
  await Promise.all([
    User.updateOne({ _id: req.user._id }, { $pull: { following: target._id } }),
    User.updateOne({ _id: target._id }, { $pull: { followers: req.user._id } }),
  ]);
  const updated = await User.findById(target._id);
  res.json({ user: userView(updated, req.user._id) });
});

router.get("/:username/followers", requireAuth, async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() }).populate("followers", "fullName username avatarUrl");
  if (!user) return res.status(404).json({ error: "User not found." });
  res.json({ users: user.followers });
});

router.get("/:username/following", requireAuth, async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() }).populate("following", "fullName username avatarUrl");
  if (!user) return res.status(404).json({ error: "User not found." });
  res.json({ users: user.following });
});

export default router;
