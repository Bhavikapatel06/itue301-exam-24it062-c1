const statusColourMap = {
  booked: "#2563eb",
  "in-transit": "#ea580c",
  "out-for-delivery": "#7c3aed",
  delivered: "#16a34a",
  cancelled: "#6b7280",
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = statusColourMap[status] || "#6b7280";

  return (
    <div className="card" style={{ marginBottom: 0 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "8px",
          marginBottom: "12px",
        }}
      >
        <div>
          <strong style={{ fontSize: "15px" }}>{trackingId}</strong>
          {serviceType === "express" && (
            <span
              style={{
                marginLeft: "8px",
                padding: "2px 8px",
                borderRadius: "4px",
                backgroundColor: "#fef3c7",
                color: "#b45309",
                fontSize: "11px",
                fontWeight: 700,
              }}
            >
              EXPRESS
            </span>
          )}
        </div>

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
          {status}
        </span>
      </div>

      <p className="parcel-meta">
        <strong>Destination:</strong> {destinationCity}
      </p>
      <p className="parcel-meta">
        <strong>Weight:</strong> {weightKg} kg
      </p>
      <p className="parcel-meta">
        <strong>Service:</strong> {serviceType}
      </p>
      <p className="parcel-meta">
        <strong>Charge:</strong> ₹{charge}
      </p>

      {status === "booked" && (
        <button
          type="button"
          className="btn-danger"
          style={{ marginTop: "12px", width: "100%" }}
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </div>
  );
}
