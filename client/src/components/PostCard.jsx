import { useState } from "react";
import { Bookmark, Heart, MessageCircle, MoreHorizontal, Send } from "lucide-react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "./Avatar.jsx";

function timeAgo(value) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
}

export default function PostCard({ post, onDelete, savedPage = false }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.likes?.some((id) => String(id) === user.id) || false);
  const [likesCount, setLikesCount] = useState(post.likes?.length || 0);
  const [saved, setSaved] = useState(savedPage || false);
  const [comments, setComments] = useState(post.comments || []);
  const [comment, setComment] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function toggleLike() {
    setError("");
    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      setLiked(data.liked);
      setLikesCount(data.likesCount);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function toggleSaved() {
    setError("");
    try {
      const { data } = await api.post(`/posts/${post._id}/bookmark`);
      setSaved(data.saved);
      if (!data.saved && savedPage) onDelete?.(post._id);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function submitComment(event) {
    event.preventDefault();
    if (!comment.trim()) return;
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, { text: comment });
      setComments(data.comments);
      setComment("");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function deletePost() {
    if (!window.confirm("Delete this post? This cannot be undone.")) return;
    setError("");
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete?.(post._id);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  const mine = post.author?._id === user.id || post.author?.id === user.id;
  return (
    <article className="post-card">
      <header className="post-header">
        <Link to={`/profile/${post.author?.username}`} className="post-author">
          <Avatar user={post.author} />
          <span>
            <strong>{post.author?.fullName}</strong>
            <small>@{post.author?.username} · {timeAgo(post.createdAt)}</small>
          </span>
        </Link>
        <div className="post-menu">
          <button className="icon-button" aria-label="Post options" onClick={mine ? deletePost : () => navigator.clipboard?.writeText(`${window.location.origin}/post/${post._id}`)}>
            <MoreHorizontal size={20} />
          </button>
        </div>
      </header>
      {post.caption && <p className="post-caption">{post.caption.split(/(#[a-z0-9_]+)/gi).map((part, index) => part.startsWith("#")
        ? <Link key={index} className="hashtag" to={`/explore?q=${encodeURIComponent(part)}`}>{part}</Link>
        : part)}</p>}
      {post.mediaUrl && (post.mediaType === "video"
        ? <video className="post-media" controls preload="metadata" src={post.mediaUrl} />
        : <img className="post-media" src={post.mediaUrl} alt="Post media" loading="lazy" />)}
      <div className="post-actions">
        <button className={`action-button ${liked ? "is-liked" : ""}`} onClick={toggleLike} aria-label={liked ? "Unlike post" : "Like post"}>
          <Heart size={20} fill={liked ? "currentColor" : "none"} /><span>{likesCount}</span>
        </button>
        <button className="action-button" onClick={() => setShowComments((value) => !value)} aria-label="Show comments">
          <MessageCircle size={20} /><span>{comments.length}</span>
        </button>
        <button className={`action-button save-action ${saved ? "is-saved" : ""}`} onClick={toggleSaved} aria-label={saved ? "Remove bookmark" : "Bookmark post"}>
          <Bookmark size={20} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      {showComments && <section className="comments">
        {comments.map((item) => <div className="comment-row" key={item._id}>
          <Avatar user={item.author} size="sm" />
          <p><strong>@{item.author?.username}</strong> {item.text}</p>
        </div>)}
        <form className="comment-form" onSubmit={submitComment}>
          <input value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Add a comment..." maxLength={500} aria-label="Write a comment" />
          <button className="text-button" disabled={!comment.trim() || busy}><Send size={16} /> Post</button>
        </form>
      </section>}
      {error && <p className="inline-error" role="alert">{error}</p>}
    </article>
  );
}
