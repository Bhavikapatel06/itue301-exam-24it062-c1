import { useAuth } from "../context/AuthContext";

export default function AgentPanel() {
  const { customer } = useAuth();

  return (
    <div className="container">
      <div className="card">
        <h2>Delivery Agent Panel</h2>
        <p>
          Welcome, <strong>{customer?.name || customer?.email}</strong>.
        </p>
        <p>
          This route is lazy-loaded and restricted to users with the{" "}
          <code>agent</code> role.
        </p>
      </div>
    </div>
  );
}
