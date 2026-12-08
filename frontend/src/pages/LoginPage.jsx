import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../api";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [mode, setMode] = useState("login"); // "login" | "register" | "agent"
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const { customer, token, login } = useAuth();
  const navigate = useNavigate();

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccessMsg("");
    if (nextMode === "agent") {
      setEmail("agent@swiftparcel.com");
      setPassword("agent123");
    } else if (email === "agent@swiftparcel.com") {
      setEmail("");
      setPassword("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (mode === "register") {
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

        setMode("login");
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

  const heading =
    mode === "register"
      ? "Customer Sign Up"
      : mode === "agent"
      ? "Agent Login (Status Update)"
      : "Customer Login";

  return (
    <div className="container">
      <div className="card login-card">
        <div className="mode-tabs">
          <button
            type="button"
            className={`mode-tab ${mode === "login" ? "mode-tab-active" : ""}`}
            onClick={() => switchMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={`mode-tab ${mode === "register" ? "mode-tab-active" : ""}`}
            onClick={() => switchMode("register")}
          >
            Sign Up
          </button>
          <button
            type="button"
            className={`mode-tab ${mode === "agent" ? "mode-tab-active" : ""}`}
            onClick={() => switchMode("agent")}
          >
            Agent Login
          </button>
        </div>

        <h2 style={{ marginTop: 0 }}>{heading}</h2>

        {token && mode !== "register" && (
          <div className="alert alert-success">
            Signed in as <strong>{customer?.email}</strong> ({customer?.role})
          </div>
        )}

        {successMsg && <div className="alert alert-success">{successMsg}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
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
              ? mode === "register"
                ? "Creating account…"
                : "Logging in…"
              : mode === "register"
              ? "Create Account"
              : mode === "agent"
              ? "Login as Agent"
              : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
