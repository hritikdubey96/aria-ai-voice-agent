
const express = require("express");
const router = express.Router();

router.post("/transfer", async (req, res) => {
  try {
    const {
      customerName,
      orderId,
      reason,
      summary
    } = req.body;

    if (!reason || !summary) {
      return res.status(400).json({
        success: false,
        message: "Reason and summary are required."
      });
    }

    // Simulated human handoff
    res.status(200).json({
      success: true,
      handedOff: true,
      message: "Customer is being connected to a human representative.",
      handoff: {
        customerName: customerName || "Unknown",
        orderId: orderId || null,
        reason,
        summary,
        status: "Pending"
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Human handoff failed."
    });
  }
});

module.exports = router;
