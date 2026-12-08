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
    <div className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "10px",
        }}
      >
        <div>
          <strong>Tracking ID: {trackingId}</strong>
          {serviceType === "express" && (
            <span
              style={{
                marginLeft: "8px",
                padding: "2px 8px",
                borderRadius: "4px",
                backgroundColor: "#fef3c7",
                color: "#b45309",
                fontSize: "12px",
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

      <p style={{ margin: "4px 0" }}>Destination: {destinationCity}</p>
      <p style={{ margin: "4px 0" }}>Weight: {weightKg} kg</p>
      <p style={{ margin: "4px 0" }}>Service Type: {serviceType}</p>
      <p style={{ margin: "4px 0" }}>Charge: ₹{charge}</p>

      {status === "booked" && (
        <button
          type="button"
          className="btn-danger"
          style={{ marginTop: "10px" }}
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </div>
  );
}
