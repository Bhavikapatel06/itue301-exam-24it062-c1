import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../api";
import ParcelCard from "../components/ParcelCard";
import { useAuth } from "../context/AuthContext";

const STATUS_OPTIONS = [
  "All",
  "booked",
  "in-transit",
  "out-for-delivery",
  "delivered",
  "cancelled",
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    const fetchMyParcels = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 401) {
          logout();
          navigate("/");
          return;
        }

        if (!response.ok) {
          throw new Error("Request failed");
        }

        const data = await response.json();
        setParcels(data.parcels || data);
      } catch {
        setError("Unable to load your parcels. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchMyParcels();
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    const parcelId = target?._id || trackingId;

    try {
      const response = await fetch(
        `${API_URL}/api/v1/parcels/${parcelId}/cancel`,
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

      if (!response.ok) {
        throw new Error("Unable to cancel parcel.");
      }

      const data = await response.json();
      const updated = data.parcel || data;

      setParcels((prev) =>
        prev.map((parcel) =>
          parcel.trackingId === updated.trackingId || parcel._id === updated._id
            ? updated
            : parcel
        )
      );
    } catch {
      setError("Unable to cancel parcel. Please try again.");
    }
  };

  const filteredParcels =
    statusFilter === "All"
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div className="container">
      <div className="page-header">
        <h2>My Parcels</h2>
        <div>
          <label
            htmlFor="statusFilter"
            style={{ marginRight: "8px", fontWeight: 600, fontSize: "14px" }}
          >
            Status:
          </label>
          <select
            id="statusFilter"
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div className="card">Loading your parcels…</div>}
      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card">No parcels found for this status.</div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
