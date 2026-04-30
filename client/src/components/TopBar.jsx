import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function TopBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="top-bar">
      <div>
        <h2>Team Task Manager</h2>
        <p className="muted">Signed in as {user?.name} ({user?.role})</p>
      </div>
      <button
        className="ghost-btn"
        onClick={() => {
          logout();
          navigate("/login");
        }}
      >
        Logout
      </button>
    </header>
  );
}
