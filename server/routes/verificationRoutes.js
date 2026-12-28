
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");

// Verify customer identity
router.post("/verify", async (req, res) => {
  try {
    const { orderId, phoneLast4 } = req.body;

    // Validate input
    if (!orderId || !phoneLast4) {
      return res.status(400).json({
        success: false,
        message: "Order ID and phone digits are required."
      });
    }

    if (!/^\d{4}$/.test(phoneLast4)) {
      return res.status(400).json({
        success: false,
        message: "Enter exactly 4 phone digits."
      });
    }

    // Find order
    const order = await Order.findOne({
      orderId: orderId.trim().toUpperCase(),
      phone: phoneLast4
    });

    // Reject invalid verification
    if (!order) {
      return res.status(401).json({
        success: false,
        message: "Verification failed. Please check your details."
      });
    }

    // Return only necessary information
    res.status(200).json({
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
        notes: order.notes
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Verification failed due to a server error."
    });
  }
});

module.exports = router;
