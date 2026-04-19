import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  function doLogout() {
    logout();
    nav("/login");
  }

  return (
    <nav className="nav">
      <Link to="/" className="brand">
        MediCare
      </Link>

      <div className="links">
        {user && <Link to="/dashboard">Dashboard</Link>}
        {user?.role === "patient" && <Link to="/doctors">Find Doctor</Link>}
        {user?.role === "patient" && <Link to="/appointments">My Appointments</Link>}
        {user?.role === "doctor" && <Link to="/appointments">Schedule</Link>}
        {user?.role === "admin" && <Link to="/admin">Admin</Link>}
        {!user && <Link to="/login">Login</Link>}
        {!user && <Link to="/signup">Sign up</Link>}
        {user && (
          <>
            <span className="user-chip">
              {user.name} ({user.role})
            </span>
            <button onClick={doLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}
