import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="nav-links">
        <span className="nav-brand">SwiftParcel</span>
        <Link to="/" className="nav-link">
          Login
        </Link>
        <Link to="/book" className="nav-link">
          Book Parcel
        </Link>
        <Link to="/my-parcels" className="nav-link">
          My Parcels
        </Link>
        <Link to="/agent" className="nav-link">
          Agent Panel
        </Link>
      </div>

      {token && (
        <div className="nav-links">
          <span style={{ fontSize: "13px", color: "#cbd5e1" }}>
            {customer?.name || customer?.email} ({role})
          </span>
          <button type="button" onClick={handleLogout} className="btn-danger">
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
