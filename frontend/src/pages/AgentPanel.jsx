import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../api";
import { useAuth } from "../context/AuthContext";

const STATUS_COLOURS = {
  booked: "#2563eb",
  "in-transit": "#ea580c",
  "out-for-delivery": "#7c3aed",
  delivered: "#16a34a",
  cancelled: "#6b7280",
};

const NEXT_ACTION_LABEL = {
  booked: "Mark In-Transit",
  "in-transit": "Mark Out for Delivery",
  "out-for-delivery": "Mark Delivered",
};

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const fetchAllParcels = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/api/v1/parcels`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 401) {
          logout();
          navigate("/");
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to load parcels");
        }

        const data = await response.json();
        setParcels(data.parcels || []);
      } catch {
        setError("Unable to load parcels. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchAllParcels();
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (parcelId) => {
    setUpdatingId(parcelId);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/v1/parcels/${parcelId}/status`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 401) {
        logout();
        navigate("/");
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to update parcel status.");
      }

      const updated = data.parcel;
      setParcels((prev) =>
        prev.map((p) =>
          p._id === updated._id ? { ...p, status: updated.status } : p
        )
      );
    } catch (err) {
      setError(err.message || "Unable to update parcel status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <h2>Delivery Agent Panel</h2>
      </div>

      {loading && <div className="card">Loading agent tools…</div>}
      {!loading && error && <div className="alert alert-error">{error}</div>}
      {!loading && !error && parcels.length === 0 && (
        <div className="card">No parcels booked yet.</div>
      )}

      {!loading && parcels.length > 0 && (
        <div className="parcel-grid">
          {parcels.map((parcel) => {
            const actionLabel = NEXT_ACTION_LABEL[parcel.status];
            const badgeColor = STATUS_COLOURS[parcel.status] || "#6b7280";

            return (
              <div key={parcel._id} className="card" style={{ marginBottom: 0 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "10px",
                  }}
                >
                  <strong>{parcel.trackingId}</strong>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: "999px",
                      backgroundColor: badgeColor,
                      color: "#ffffff",
                      fontSize: "12px",
                      fontWeight: 600,
                      textTransform: "capitalize",
                    }}
                  >
                    {parcel.status}
                  </span>
                </div>

                <p className="parcel-meta">
                  <strong>Customer:</strong>{" "}
                  {parcel.customerId?.name || parcel.customerId?.email || "—"}
                </p>
                <p className="parcel-meta">
                  <strong>Destination:</strong> {parcel.destinationCity}
                </p>
                <p className="parcel-meta">
                  <strong>Weight / Type:</strong> {parcel.weightKg} kg (
                  {parcel.serviceType})
                </p>
                <p className="parcel-meta">
                  <strong>Charge:</strong> ₹{parcel.charge}
                </p>

                {actionLabel && (
                  <button
                    type="button"
                    style={{ marginTop: "12px", width: "100%" }}
                    disabled={updatingId === parcel._id}
                    onClick={() => handleAdvanceStatus(parcel._id)}
                  >
                    {updatingId === parcel._id ? "Updating…" : actionLabel}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
