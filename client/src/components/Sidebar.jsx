import { Bookmark, Compass, Home, LogOut, PlusSquare, Search, UserRound } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "./Avatar.jsx";

const links = [
  { to: "/", label: "Home", icon: Home },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/saved", label: "Saved", icon: Bookmark },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  async function handleLogout() {
    await logout();
    navigate("/login");
  }
  return <>
    <aside className="sidebar">
      <NavLink to="/" className="brand"><span className="brand-mark">n</span><span>nexus<span className="brand-dot">.</span></span></NavLink>
      <div className="nav-section-label">MENU</div>
      <nav className="main-nav">
        {links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          <Icon size={20} strokeWidth={1.8} /><span>{label}</span>
        </NavLink>)}
        <a className="nav-link" href="/#create-post"><PlusSquare size={20} strokeWidth={1.8} /><span>Create post</span></a>
      </nav>
      <div className="sidebar-bottom">
        <NavLink to={`/profile/${user.username}`} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          <UserRound size={20} strokeWidth={1.8} /><span>My profile</span>
        </NavLink>
        <button className="nav-link logout-link" onClick={handleLogout}><LogOut size={20} strokeWidth={1.8} /><span>Sign out</span></button>
        <div className="sidebar-user">
          <Avatar user={user} />
          <span><strong>{user.fullName}</strong><small>@{user.username}</small></span>
        </div>
      </div>
    </aside>
    <nav className="mobile-nav">
      {links.filter((item) => item.to !== "/saved").map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === "/"} aria-label={label}><Icon size={21} /></NavLink>)}
      <NavLink to={`/profile/${user.username}`} aria-label="My profile"><UserRound size={21} /></NavLink>
      <NavLink to="/saved" aria-label="Saved"><Bookmark size={21} /></NavLink>
    </nav>
  </>;
}
