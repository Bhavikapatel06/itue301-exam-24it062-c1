const ALLOWED_SERVICES = ["standard", "express"];

function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  if (typeof originHubId !== "string" || !originHubId.trim()) {
    return res.status(400).json({
      success: false,
      message: "originHubId is required",
    });
  }

  if (typeof destinationCity !== "string" || !destinationCity.trim()) {
    return res.status(400).json({
      success: false,
      message: "destinationCity must be a non-empty string",
    });
  }

  if (typeof weightKg !== "number" || !Number.isFinite(weightKg) || weightKg <= 0) {
    return res.status(400).json({
      success: false,
      message: "weightKg must be a positive number",
    });
  }

  if (!ALLOWED_SERVICES.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either standard or express",
    });
  }

  next();
}

module.exports = validateParcel;
