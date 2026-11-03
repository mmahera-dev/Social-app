import { useEffect, useState } from "react";
import { ArrowRight, ImagePlus, LoaderCircle, LockKeyhole, Search, Sparkles } from "lucide-react";
import { Link, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from "react-router-dom";
import api, { backendConfigured, getErrorMessage } from "./api.js";
import Avatar from "./components/Avatar.jsx";
import PostCard from "./components/PostCard.jsx";
import Sidebar from "./components/Sidebar.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function Loading({ label = "Loading your space..." }) {
  return <div className="loading-state"><LoaderCircle className="spin" size={22} />{label}</div>;
}

function AuthPage() {
  const [mode, setMode] = useState("login");
  const [values, setValues] = useState({ identifier: "", password: "", fullName: "", username: "", email: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { user, login, register, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) return <Loading />;
  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") await login(values.identifier, values.password);
      else await register({ fullName: values.fullName, username: values.username, email: values.email, password: values.password });
      navigate("/");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-page">
    <section className="auth-art">
      <div className="auth-orb orb-one" /><div className="auth-orb orb-two" />
      <div className="auth-art-content">
        <div className="brand auth-brand"><span className="brand-mark">n</span><span>nexus<span className="brand-dot">.</span></span></div>
        <p className="eyebrow">A LITTLE MORE HUMAN</p>
        <h1>Your people.<br />Your perspective.<br /><em>Your place.</em></h1>
        <p className="auth-intro">A thoughtful corner of the internet to share what moves you and find the people who get it.</p>
        <div className="auth-art-foot"><span className="live-dot" /> A quieter kind of social</div>
      </div>
      <div className="auth-art-note">Make space for what matters <span>↗</span></div>
    </section>
    <section className="auth-panel">
      <div className="auth-form-wrap">
        <span className="mobile-auth-brand brand"><span className="brand-mark">n</span><span>nexus<span className="brand-dot">.</span></span></span>
        <p className="eyebrow">{mode === "login" ? "WELCOME BACK" : "YOUR NEXT CHAPTER"}</p>
        <h2>{mode === "login" ? "Good to see you." : "Find your people."}</h2>
        <p className="auth-subtitle">{mode === "login" ? "Sign in and pick up where you left off." : "Create an account. It only takes a minute."}</p>
        {!backendConfigured && <div className="preview-notice" role="status">Frontend preview — the API is not connected yet, so sign-in and social features are unavailable.</div>}
        <form className="auth-form" onSubmit={submit}>
          {mode === "register" && <>
            <label>Full name<input required autoComplete="name" maxLength={60} value={values.fullName} onChange={(e) => setValues({ ...values, fullName: e.target.value })} placeholder="What should we call you?" /></label>
            <label>Username<input required autoComplete="username" minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]+" value={values.username} onChange={(e) => setValues({ ...values, username: e.target.value })} placeholder="yourname" /></label>
            <label>Email address<input required type="email" autoComplete="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} placeholder="you@example.com" /></label>
          </>}
          {mode === "login" && <label>Username or email<input required autoComplete="username" value={values.identifier} onChange={(e) => setValues({ ...values, identifier: e.target.value })} placeholder="you@example.com" /></label>}
          <label>Password<input required type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "register" ? 8 : undefined} maxLength={128} value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} placeholder={mode === "register" ? "At least 8 characters" : "Your password"} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button auth-submit" disabled={busy || !backendConfigured}>{busy ? "One moment..." : mode === "login" ? "Sign in" : "Create account"} <ArrowRight size={17} /></button>
        </form>
        <p className="auth-switch">{mode === "login" ? "New to Nexus?" : "Already have an account?"} <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}> {mode === "login" ? "Create an account" : "Sign in"}</button></p>
        <div className="auth-assurance"><LockKeyhole size={14} /> Your space is yours. Always.</div>
      </div>
    </section>
  </main>;
}

function CreatePost({ onCreated }) {
  const { user } = useAuth();
  const [caption, setCaption] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState("image");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post("/posts", {
        caption,
        mediaUrl,
        mediaType: mediaUrl ? mediaType : "none",
      });
      onCreated(data.post);
      setCaption("");
      setMediaUrl("");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return <form className="composer card-surface" id="create-post" onSubmit={submit}>
    <div className="composer-top"><Avatar user={user} /><textarea value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="What’s on your mind?" maxLength={2200} rows={2} aria-label="Post caption" /></div>
    <div className="composer-footer">
      <details className="media-details">
        <summary><ImagePlus size={17} /> Add media link</summary>
        <div className="media-entry">
          <input type="url" value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} placeholder="https://…" aria-label="Media URL" />
          {mediaUrl && <select value={mediaType} onChange={(e) => setMediaType(e.target.value)} aria-label="Media type"><option value="image">Image</option><option value="video">Video</option></select>}
        </div>
      </details>
      <button className="primary-button small-button" disabled={busy || (!caption.trim() && !mediaUrl)}>{busy ? "Sharing…" : "Share post"} <ArrowRight size={15} /></button>
    </div>
    {error && <p className="inline-error" role="alert">{error}</p>}
  </form>;
}

function SuggestionRail() {
  const [users, setUsers] = useState([]);
  useEffect(() => {
    api.get("/users/suggested").then(({ data }) => setUsers(data.users)).catch((error) => console.error("Could not load suggestions:", error));
  }, []);
  return <aside className="right-rail">
    <div className="rail-heading"><span>PEOPLE TO KNOW</span><Sparkles size={16} /></div>
    {users.length ? <div className="suggestion-list">{users.slice(0, 4).map((person) => <div className="suggestion" key={person.id}>
      <Avatar user={person} size="sm" />
      <span className="suggestion-info"><strong>{person.fullName}</strong><small>@{person.username}</small></span>
      <a className="follow-mini" href={`/profile/${person.username}`} aria-label={`View ${person.fullName}`}>+</a>
    </div>)}</div> : <p className="rail-empty">Your next connection is out there.</p>}
    <div className="rail-note"><span className="rail-note-icon">✳</span><div><strong>Good things grow here.</strong><p>Share a thought, start a conversation, make a connection.</p></div></div>
    <footer className="rail-footer">A place to be yourself.<br />© {new Date().getFullYear()} Nexus</footer>
  </aside>;
}

function FeedPage({ savedOnly = false }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  async function loadFeed(nextPage = 1) {
    setError("");
    setLoading(true);
    try {
      const { data } = await api.get(savedOnly ? "/posts/saved" : "/posts", { params: savedOnly ? {} : { page: nextPage } });
      setPosts((current) => nextPage === 1 || savedOnly ? data.posts : [...current, ...data.posts]);
      setHasMore(data.hasMore || false);
      setPage(nextPage);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { loadFeed(); }, [savedOnly]);

  return <div className="page-grid">
    <main className="feed-column">
      <header className="page-heading">
        <div><p className="eyebrow">{savedOnly ? "YOUR COLLECTION" : "YOUR CORNER OF NEXUS"}</p><h1>{savedOnly ? "Saved for later" : "The daily"}{!savedOnly && <><br /><span>current.</span></>}</h1></div>
        {!savedOnly && <div className="heading-date"><span className="live-dot" /> YOUR FEED</div>}
      </header>
      {!savedOnly && <CreatePost onCreated={(post) => setPosts((current) => [post, ...current])} />}
      {error && <div className="error-banner" role="alert">{error} <button onClick={() => loadFeed()}>Try again</button></div>}
      {!loading && posts.length === 0 && <div className="empty-state card-surface"><span className="empty-icon">✳</span><h2>{savedOnly ? "Nothing tucked away yet." : "A little quiet in here."}</h2><p>{savedOnly ? "Save posts you want to come back to." : "Share a thought or find someone new to follow. Your feed starts with you."}</p></div>}
      <div className="post-list">{posts.map((post) => <PostCard key={post._id} post={post} savedPage={savedOnly} onDelete={(id) => setPosts((current) => current.filter((item) => item._id !== id))} />)}</div>
      {loading && <Loading label="Finding the latest..." />}
      {!loading && hasMore && <button className="load-more" onClick={() => loadFeed(page + 1)}>Show more posts <ArrowRight size={16} /></button>}
    </main>
    {!savedOnly && <SuggestionRail />}
  </div>;
}

function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");
  const [results, setResults] = useState({ users: [], posts: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const term = params.get("q")?.trim();
    if (!term) { setResults({ users: [], posts: [] }); return; }
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      api.get("/search/users", { params: { q: term.replace(/^#/, "") } }),
      api.get("/search/posts", { params: { q: term } }),
    ]).then(([users, posts]) => {
      if (active) setResults({ users: users.data.users, posts: posts.data.posts });
    }).catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [params]);

  function search(event) {
    event.preventDefault();
    setParams(query.trim() ? { q: query.trim() } : {});
  }
  return <div className="explore-page">
    <header className="page-heading"><div><p className="eyebrow">OUT THERE, IN HERE</p><h1>Find your <span>people.</span></h1></div></header>
    <form className="search-bar" onSubmit={search}><Search size={20} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search people, posts, or #hashtags" aria-label="Search Nexus" /><button className="primary-button small-button">Search</button></form>
    {!params.get("q") && <section className="explore-welcome card-surface"><span className="empty-icon">✳</span><div><h2>Curiosity looks good on you.</h2><p>Search a name, a thought, or a hashtag and see where it takes you.</p></div></section>}
    {error && <p className="form-error">{error}</p>}
    {loading && <Loading label="Looking around..." />}
    {!loading && params.get("q") && <>
      <section className="result-section"><div className="section-title"><h2>People</h2><span>{results.users.length} found</span></div>
        {results.users.length ? <div className="people-grid">{results.users.map((person) => <Link className="person-card card-surface" key={person.id} to={`/profile/${person.username}`}><Avatar user={person} size="lg" /><strong>{person.fullName}</strong><small>@{person.username}</small>{person.bio && <p>{person.bio}</p>}</Link>)}</div> : <p className="result-empty">No people found for “{params.get("q")}”.</p>}
      </section>
      <section className="result-section"><div className="section-title"><h2>Posts</h2><span>{results.posts.length} found</span></div>
        {results.posts.length ? <div className="post-list">{results.posts.map((post) => <PostCard key={post._id} post={post} />)}</div> : <p className="result-empty">No posts found just yet.</p>}
      </section>
    </>}
  </div>;
}

function ProfilePage() {
  const { username } = useParams();
  const { user: me, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: "", bio: "", avatarUrl: "" });
  const mine = me.username === username;

  useEffect(() => {
    setLoading(true);
    api.get(`/users/${encodeURIComponent(username)}`).then(({ data }) => {
      setProfile(data.user);
      setPosts(data.posts);
      setForm({ fullName: data.user.fullName, bio: data.user.bio || "", avatarUrl: data.user.avatarUrl || "" });
      setError("");
    }).catch((requestError) => setError(getErrorMessage(requestError))).finally(() => setLoading(false));
  }, [username]);

  async function toggleFollow() {
    try {
      const { data } = profile.isFollowing
        ? await api.delete(`/users/${encodeURIComponent(username)}/follow`)
        : await api.post(`/users/${encodeURIComponent(username)}/follow`);
      setProfile((current) => ({ ...data.user, postsCount: current.postsCount }));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }
  async function saveProfile(event) {
    event.preventDefault();
    try {
      const { data } = await api.put("/users/me", form);
      setProfile((current) => ({ ...data.user, postsCount: current.postsCount }));
      updateUser({ ...me, ...data.user });
      setEditing(false);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  if (loading) return <Loading />;
  if (error && !profile) return <div className="error-banner">{error}</div>;
  if (!profile) return null;
  return <div className="profile-page">
    <div className="profile-cover"><div className="cover-orb" /></div>
    <section className="profile-intro card-surface">
      <Avatar user={profile} size="xl" />
      <div className="profile-main"><div className="profile-title"><div><h1>{profile.fullName}</h1><p>@{profile.username}</p></div>
        {mine ? <button className="outline-button" onClick={() => setEditing((value) => !value)}>{editing ? "Cancel" : "Edit profile"}</button>
          : <button className={profile.isFollowing ? "outline-button" : "primary-button small-button"} onClick={toggleFollow}>{profile.isFollowing ? "Following" : "Follow"}</button>}
      </div>
      {profile.bio && <p className="profile-bio">{profile.bio}</p>}
      <div className="profile-stats"><span><strong>{profile.postsCount}</strong> posts</span><span><strong>{profile.followersCount}</strong> followers</span><span><strong>{profile.followingCount}</strong> following</span></div>
      {editing && <form className="profile-edit" onSubmit={saveProfile}>
        <label>Full name<input required maxLength={60} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></label>
        <label>Bio<textarea maxLength={160} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
        <label>Avatar image URL<input type="url" value={form.avatarUrl} onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })} placeholder="https://…" /></label>
        <button className="primary-button small-button">Save changes</button>
      </form>}
      </div>
    </section>
    {error && <p className="form-error">{error}</p>}
    <div className="profile-post-heading"><p className="eyebrow">THEIR STORY SO FAR</p><h2>Posts <span>({profile.postsCount})</span></h2></div>
    {posts.length ? <div className="post-list">{posts.map((post) => <PostCard key={post._id} post={post} onDelete={(id) => setPosts((current) => current.filter((item) => item._id !== id))} />)}</div>
      : <div className="empty-state card-surface"><span className="empty-icon">✳</span><h2>Nothing here just yet.</h2><p>When they share something, you’ll find it here.</p></div>}
  </div>;
}

function AppLayout() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  return <div className="app-shell"><Sidebar /><div className="app-main"><header className="mobile-header"><Link to="/" className="brand"><span className="brand-mark">n</span><span>nexus<span className="brand-dot">.</span></span></Link><Link to={`/profile/${user.username}`} aria-label="My profile"><Avatar user={user} size="sm" /></Link></header>
    <Routes>
      <Route path="/" element={<FeedPage />} />
      <Route path="/saved" element={<FeedPage savedOnly />} />
      <Route path="/explore" element={<ExplorePage />} />
      <Route path="/profile/:username" element={<ProfilePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </div></div>;
}

export default function App() {
  return <Routes><Route path="/login" element={<AuthPage />} /><Route path="*" element={<AppLayout />} /></Routes>;
}
