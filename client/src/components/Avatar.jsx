export default function Avatar({ user, size = "md", className = "" }) {
  const initials = user?.fullName?.trim()?.[0] || user?.username?.[0] || "?";
  return user?.avatarUrl ? (
    <img className={`avatar avatar-${size} ${className}`} src={user.avatarUrl} alt="" />
  ) : (
    <span className={`avatar avatar-fallback avatar-${size} ${className}`} aria-label={user?.fullName || "User"}>
      {initials.toUpperCase()}
    </span>
  );
}
