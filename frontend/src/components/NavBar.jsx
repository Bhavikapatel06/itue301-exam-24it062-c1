import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "12px 24px",
  backgroundColor: "#1e293b",
  color: "#ffffff",
};

const linksStyle = {
  display: "flex",
  gap: "16px",
  alignItems: "center",
};

const linkStyle = {
  color: "#ffffff",
  textDecoration: "none",
  fontWeight: 500,
};

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav style={navStyle}>
      <div style={linksStyle}>
        <strong style={{ marginRight: "12px" }}>SwiftParcel</strong>
        <Link to="/" style={linkStyle}>
          Login
        </Link>
        <Link to="/book" style={linkStyle}>
          Book Parcel
        </Link>
        <Link to="/my-parcels" style={linkStyle}>
          My Parcels
        </Link>
        <Link to="/agent" style={linkStyle}>
          Agent Panel
        </Link>
      </div>

      {token && (
        <div style={linksStyle}>
          <span style={{ fontSize: "14px" }}>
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
