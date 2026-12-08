import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../api";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const { customer, token, login } = useAuth();
  const navigate = useNavigate();

  const handleToggleMode = () => {
    setIsRegisterMode((prev) => !prev);
    setError("");
    setSuccessMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (isRegisterMode) {
        const response = await fetch(`${API_URL}/api/v1/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Registration failed.");
        }

        setIsRegisterMode(false);
        setPassword("");
        setSuccessMsg("Account created successfully! Please log in.");
      } else {
        const response = await fetch(`${API_URL}/api/v1/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Invalid email or password.");
        }

        const loggedInCustomer = data.customer || data.user;
        login(loggedInCustomer, data.token);
        navigate(loggedInCustomer?.role === "agent" ? "/agent" : "/book");
      }
    } catch (err) {
      setError(err.message || "Unable to complete request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card login-card">
        <h2 style={{ marginTop: 0 }}>
          {isRegisterMode ? "Create SwiftParcel Account" : "SwiftParcel Login"}
        </h2>

        {token && !isRegisterMode && (
          <div className="alert alert-success">
            Signed in as <strong>{customer?.email}</strong> ({customer?.role})
          </div>
        )}

        {successMsg && <div className="alert alert-success">{successMsg}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {isRegisterMode && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Asha Patel"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone (10 digits)</label>
                <input
                  id="phone"
                  type="tel"
                  pattern="[0-9]{10}"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
            />
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading
              ? isRegisterMode
                ? "Creating account…"
                : "Logging in…"
              : isRegisterMode
              ? "Sign Up"
              : "Login"}
          </button>
        </form>

        <p style={{ marginTop: "16px", marginBottom: 0, textAlign: "center", fontSize: "14px" }}>
          {isRegisterMode ? "Already have an account?" : "First time here?"}{" "}
          <button
            type="button"
            onClick={handleToggleMode}
            style={{
              background: "none",
              color: "#2563eb",
              padding: 0,
              boxShadow: "none",
              transform: "none",
              textDecoration: "underline",
            }}
          >
            {isRegisterMode ? "Login" : "Sign up"}
          </button>
        </p>
      </div>
    </div>
  );
}
