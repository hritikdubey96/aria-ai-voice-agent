
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");

// Get order details
router.post("/details", async (req, res) => {
  try {
    const { orderId, phoneLast4 } = req.body;

    if (!orderId || !/^\d{4}$/.test(phoneLast4 || "")) {
      return res.status(400).json({
        success: false,
        message: "Valid order ID and four phone digits are required."
      });
    }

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

    res.status(200).json({
      success: true,
      message: "Order details retrieved successfully!",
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
      message: "Unable to retrieve order details."
    });
  }
});

module.exports = router;
