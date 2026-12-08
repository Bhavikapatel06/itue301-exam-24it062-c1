import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getNavLinkClass = ({ isActive }) =>
    isActive ? "nav-link nav-link-active" : "nav-link";

  return (
    <nav className="navbar">
      <span className="nav-brand">SwiftParcel</span>

      <div className="nav-links">
        <NavLink to="/" end className={getNavLinkClass}>
          Login
        </NavLink>

        {role === "agent" ? (
          <NavLink to="/agent" className={getNavLinkClass}>
            Agent Panel
          </NavLink>
        ) : (
          <>
            <NavLink to="/book" className={getNavLinkClass}>
              Book Parcel
            </NavLink>
            <NavLink to="/my-parcels" className={getNavLinkClass}>
              My Parcels
            </NavLink>
          </>
        )}
      </div>

      <div className="nav-user">
        {token && (
          <>
            <span style={{ fontSize: "13px", color: "#cbd5e1" }}>
              {customer?.name || customer?.email} ({role})
            </span>
            <button type="button" onClick={handleLogout} className="btn-danger">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
