
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");

// Normalize order ID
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

// Cancel an order
router.post("/cancel", async (req, res) => {
  try {
    const { orderId, phoneLast4 } = req.body;

    // Validate required fields
    if (!orderId || !phoneLast4) {
      return res.status(400).json({
        success: false,
        message: "Order ID and phone digits are required.",
      });
    }

    // Normalize order ID
    const normalizedOrderId = normalizeOrderId(orderId);

    if (!normalizedOrderId) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid order ID.",
      });
    }

    // Validate phone digits
    const normalizedPhone = String(phoneLast4).trim();

    if (!/^\d{4}$/.test(normalizedPhone)) {
      return res.status(400).json({
        success: false,
        message: "Enter exactly 4 phone digits.",
      });
    }

    // Verify customer
    const order = await Order.findOne({
      orderId: normalizedOrderId,
      phone: normalizedPhone,
    });

    if (!order) {
      return res.status(401).json({
        success: false,
        message: "Unable to verify customer.",
      });
    }

    // Only Processing orders can be cancelled
    if (order.status !== "Processing") {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled because its current status is ${order.status}.`,
      });
    }

    // Cancel order
    order.status = "Cancelled";
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Your order has been cancelled successfully.",
      orderId: order.orderId,
      status: order.status,
    });

  } catch (error) {
    console.error("Cancel Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel order.",
    });
  }
});

module.exports = router;
