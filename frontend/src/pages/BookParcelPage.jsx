import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../api";
import { useAuth } from "../context/AuthContext";

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [bookedTrackingId, setBookedTrackingId] = useState("");

  useEffect(() => {
    const fetchHubs = async () => {
      setHubsLoading(true);
      try {
        const response = await fetch(`${API_URL}/api/v1/hubs`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.status === 401) {
          logout();
          navigate("/");
          return;
        }
        if (!response.ok) {
          throw new Error("Failed to load hubs");
        }
        const data = await response.json();
        const hubList = data.hubs || data;
        setHubs(hubList);
        if (hubList.length > 0) {
          setOriginHubId(hubList[0]._id);
        }
      } catch {
        setError("Unable to load origin hubs. Please try again.");
      } finally {
        setHubsLoading(false);
      }
    };

    fetchHubs();
  }, [token, logout, navigate]);

  // Derive estimated charge directly during render from form state
  const numericWeight = Number(weightKg);
  const estimatedCharge =
    numericWeight > 0
      ? Math.round(
          (50 + 20 * numericWeight) * (serviceType === "express" ? 1.5 : 1)
        )
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!originHubId || !destinationCity.trim() || numericWeight <= 0) {
      return;
    }

    setError("");
    setBookedTrackingId("");
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate("/");
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to book parcel.");
      }

      const parcel = data.parcel || data;
      setBookedTrackingId(parcel.trackingId);
      setDestinationCity("");
      setWeightKg("");
    } catch (err) {
      setError(err.message || "Unable to book parcel. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: "520px", margin: "0 auto" }}>
        <h2 style={{ marginTop: 0 }}>Book a Parcel</h2>

        {error && <div className="alert alert-error">{error}</div>}
        {bookedTrackingId && (
          <div className="alert alert-success">
            Parcel booked successfully! Tracking ID:{" "}
            <strong>{bookedTrackingId}</strong>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading || hubs.length === 0}
              required
            >
              {hubsLoading ? (
                <option value="">Loading hubs…</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city} ({hub.pincode})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Surat"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              type="number"
              min="0.1"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="e.g. 2"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </div>

          <div className="estimate-box">
            Estimated charge: ₹{estimatedCharge}
          </div>

          <div>
            <button type="submit" disabled={submitting || hubsLoading}>
              {submitting ? "Booking…" : "Book Parcel"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
