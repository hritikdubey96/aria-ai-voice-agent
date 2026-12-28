
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");

// Cancel an order
router.post("/cancel", async (req, res) => {
  try {
    const { orderId, phoneLast4 } = req.body;

    // Validate input
    if (!orderId || !/^\d{4}$/.test(phoneLast4 || "")) {
      return res.status(400).json({
        success: false,
        message: "Valid order ID and phone digits are required."
      });
    }

    // Verify customer
    const order = await Order.findOne({
      orderId: orderId.trim().toUpperCase(),
      phone: phoneLast4
    });

    if (!order) {
      return res.status(401).json({
        success: false,
        message: "Unable to verify customer."
      });
    }

    // Check order status
    if (order.status !== "Processing") {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled because its current status is ${order.status}.`
      });
    }

    // Cancel order
    order.status = "Cancelled";
    await order.save();

    res.status(200).json({
      success: true,
      message: "Your order has been cancelled successfully.",
      orderId: order.orderId,
      status: order.status
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to cancel order."
    });
  }
});

module.exports = router;
