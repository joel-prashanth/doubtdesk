import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function TopBar({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-ink px-4 py-2 text-white">
      <Link to="/" className="text-lg font-bold">
        Doubt<span className="bg-highlighter px-0.5 text-ink">Desk</span>
      </Link>
      {children}
      <nav className="flex items-center gap-4 text-sm font-medium">
        {user.role !== "student" && <Link to="/instructor">Doubts</Link>}
        <span className="text-white/60 max-sm:hidden">{user.name}</span>
        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="rounded-[3px] border border-white/30 px-3 py-1"
        >
          Log out
        </button>
      </nav>
    </header>
  );
}
