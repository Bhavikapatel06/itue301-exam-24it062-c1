const express = require("express");
const mongoose = require("mongoose");
const parcelEvents = require("../events/parcelEvents");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");
const Customer = require("../models/Customer");
const Hub = require("../models/Hub");
const Parcel = require("../models/Parcel");

const router = express.Router();

const NEXT_STATUS = {
  booked: "in-transit",
  "in-transit": "out-for-delivery",
  "out-for-delivery": "delivered",
};

function findParcelByIdOrTracking(id) {
  const query = mongoose.Types.ObjectId.isValid(id)
    ? { _id: id }
    : { trackingId: id };
  return Parcel.findOne(query);
}

// POST /api/v1/parcels - Customer only
router.post(
  "/",
  authGuard,
  authorize("customer"),
  validateParcel,
  async (req, res, next) => {
    try {
      const { originHubId, destinationCity, weightKg, serviceType } = req.body;

      const hub = await Hub.findById(originHubId);
      if (!hub) {
        return res.status(404).json({
          success: false,
          message: "Origin hub not found",
        });
      }

      if (!hub.isOperational) {
        return res.status(400).json({
          success: false,
          message: "Selected origin hub is currently not operational",
        });
      }

      const charge = Math.round(
        (50 + 20 * weightKg) * (serviceType === "express" ? 1.5 : 1)
      );
      const trackingId = `SP-${Date.now().toString().slice(-6)}-${Math.floor(
        100 + Math.random() * 900
      )}`;

      const parcel = await Parcel.create({
        trackingId,
        customerId: req.user.id,
        originHubId: hub._id,
        destinationCity: destinationCity.trim(),
        weightKg,
        serviceType,
        charge,
        status: "booked",
      });

      const customer = await Customer.findById(req.user.id).select("email").lean();
      parcelEvents.emit("parcel-booked", {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer?.email || "",
      });

      res.status(201).json({ success: true, parcel });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/parcels - Agent only (list all parcels for status management)
router.get("/", authGuard, authorize("agent"), async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .populate("customerId", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/parcels/my - Customer only
router.get("/my", authGuard, authorize("customer"), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id }).sort({
      createdAt: -1,
    });
    res.status(200).json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/cancel - Owner only
router.patch("/:id/cancel", authGuard, async (req, res, next) => {
  try {
    const parcel = await findParcelByIdOrTracking(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found",
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: you can only cancel your own parcel",
      });
    }

    if (parcel.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only parcels with booked status can be cancelled",
      });
    }

    parcel.status = "cancelled";
    await parcel.save();

    res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/status - Agent only (move to next status)
router.patch(
  "/:id/status",
  authGuard,
  authorize("agent"),
  async (req, res, next) => {
    try {
      const parcel = await findParcelByIdOrTracking(req.params.id);
      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found",
        });
      }

      const nextStatus = NEXT_STATUS[parcel.status];
      if (!nextStatus) {
        return res.status(400).json({
          success: false,
          message: `Cannot advance parcel from '${parcel.status}' status`,
        });
      }

      parcel.status = nextStatus;
      await parcel.save();

      res.status(200).json({ success: true, parcel });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
