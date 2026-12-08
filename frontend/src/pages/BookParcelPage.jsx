import { useState } from "react";

const SAMPLE_HUBS = [
  { id: "hub-ahm", name: "Ahmedabad Central Hub (380001)" },
  { id: "hub-srt", name: "Surat Ring Road Hub (395002)" },
  { id: "hub-vad", name: "Vadodara Alkapuri Hub (390007)" },
  { id: "hub-raj", name: "Rajkot Main Hub (360001)" },
];

export default function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState(SAMPLE_HUBS[0].id);
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");
  const [confirmation, setConfirmation] = useState(null);

  // Derive estimated charge directly during render from form state
  const numericWeight = Number(weightKg);
  const estimatedCharge =
    numericWeight > 0
      ? Math.round(
          (50 + 20 * numericWeight) * (serviceType === "express" ? 1.5 : 1)
        )
      : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!destinationCity.trim() || numericWeight <= 0) {
      return;
    }

    const selectedHub = SAMPLE_HUBS.find((hub) => hub.id === originHubId);
    setConfirmation({
      originHub: selectedHub?.name || originHubId,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType,
      charge: estimatedCharge,
    });
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Book a Parcel</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
            >
              {SAMPLE_HUBS.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.name}
                </option>
              ))}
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

          <p style={{ fontSize: "18px", fontWeight: 700, margin: "16px 0" }}>
            Estimated charge: ₹{estimatedCharge}
          </p>

          <button type="submit">Book Parcel</button>
        </form>

        {confirmation && (
          <div
            style={{
              marginTop: "16px",
              padding: "12px",
              backgroundColor: "#dcfce7",
              borderRadius: "6px",
            }}
          >
            <strong>Parcel booked!</strong> {confirmation.originHub} →{" "}
            {confirmation.destinationCity} ({confirmation.weightKg} kg,{" "}
            {confirmation.serviceType}) — ₹{confirmation.charge}
          </div>
        )}
      </div>
    </div>
  );
}
