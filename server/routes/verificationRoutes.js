
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");

// Normalize order ID formats
const normalizeOrderId = (value) => {
  const cleaned = String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

  if (/^ORD\d+$/.test(cleaned)) {
    return `ORD-${cleaned.slice(3)}`;
  }

  if (/^\d+$/.test(cleaned)) {
    return `ORD-${cleaned}`;
  }

  return null;
};

// Verify customer identity
router.post("/verify", async (req, res) => {
  try {
    const { orderId, phoneLast4 } = req.body;

    if (!orderId || !phoneLast4) {
      return res.status(400).json({
        success: false,
        message: "Order ID and phone digits are required.",
      });
    }

    const normalizedOrderId = normalizeOrderId(orderId);
    const normalizedPhone = String(phoneLast4).trim();

    if (!normalizedOrderId) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid order ID.",
      });
    }

    if (!/^\d{4}$/.test(normalizedPhone)) {
      return res.status(400).json({
        success: false,
        message: "Enter exactly 4 phone digits.",
      });
    }

    const order = await Order.findOne({
      orderId: normalizedOrderId,
      phone: normalizedPhone,
    });

    if (!order) {
      return res.status(401).json({
        success: false,
        message: "Verification failed. Please check your details.",
      });
    }

    return res.status(200).json({
      success: true,
      verified: true,
      message: "Customer verified successfully!",
      order: {
        orderId: order.orderId,
        customerName: order.customerName,
        product: order.product,
        amount: order.amount,
        status: order.status,
        paymentMethod: order.paymentMethod,
        trackingNumber: order.trackingNumber,
        notes: order.notes,
      },
    });
  } catch (error) {
    console.error("Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Verification failed due to a server error.",
    });
  }
});

module.exports = router;
