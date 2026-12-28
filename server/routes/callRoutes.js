
const express = require("express");
const router = express.Router();
const Call = require("../models/Call");

// =====================================
// VAPI WEBHOOK - SAVE CALL TRANSCRIPT
// =====================================
router.post("/webhook", async (req, res) => {
  try {
    const { message } = req.body;

    // Acknowledge Vapi immediately
    res.sendStatus(200);

    if (message?.type !== "end-of-call-report") return;

    const callId = message.call?.id;
    if (!callId) return;

    const artifact = message.artifact || {};

    // Exclude system prompt from transcript
    const transcript = (artifact.messages || [])
      .filter(
        (item) =>
          item.message &&
          ["user", "bot", "assistant", "tool"].includes(item.role)
      )
      .map((item) => ({
        role: item.role === "bot" ? "assistant" : item.role,
        message: item.message,
        timestamp: item.time
          ? new Date(item.time)
          : message.startedAt
          ? new Date(message.startedAt)
          : new Date(),
      }));

    // Create or update call record
    await Call.findOneAndUpdate(
      { callId },
      {
        $set: {
          transcript,
          duration: message.durationSeconds || 0,
        },
        $setOnInsert: {
          callId,
        },
      },
      { upsert: true, new: true }
    );

    console.log("Vapi call report saved:", callId);
  } catch (error) {
    console.error("Webhook error:", error);
  }
});

// =====================================
// MANUALLY SAVE CALL RECORD
// =====================================
router.post("/", async (req, res) => {
  try {
    const {
      callId,
      customerIntent,
      orderId,
      customerVerified,
      resolutionStatus,
      toolsUsed,
      humanHandoffStatus,
      language,
      customerSentiment,
      voiceSettings,
      summary,
      duration,
      transcript,
    } = req.body;

    if (!callId) {
      return res.status(400).json({
        success: false,
        message: "Call ID is required.",
      });
    }

    const existingCall = await Call.findOne({ callId });

    if (existingCall) {
      return res.status(409).json({
        success: false,
        message: "Call record already exists.",
      });
    }

    const newCall = await Call.create({
      callId,
      customerIntent,
      orderId,
      customerVerified,
      resolutionStatus,
      toolsUsed,
      humanHandoffStatus,
      language,
      customerSentiment,
      voiceSettings,
      summary,
      duration,
      transcript,
    });

    return res.status(201).json({
      success: true,
      message: "Call record saved successfully.",
      call: newCall,
    });
  } catch (error) {
    console.error("Save call error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save call record.",
    });
  }
});

// =====================================
// GET ALL CALL RECORDS
// =====================================
router.get("/", async (req, res) => {
  try {
    const calls = await Call.find()
      .sort({ createdAt: -1 })
      .select("-__v");

    return res.status(200).json({
      success: true,
      count: calls.length,
      calls,
    });
  } catch (error) {
    console.error("Fetch calls error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch call records.",
    });
  }
});

// =====================================
// GET ONE CALL BY CALL ID
// =====================================
router.get("/:callId", async (req, res) => {
  try {
    const call = await Call.findOne({
      callId: req.params.callId,
    });

    if (!call) {
      return res.status(404).json({
        success: false,
        message: "Call record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      call,
    });
  } catch (error) {
    console.error("Fetch call error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch call record.",
    });
  }
});

module.exports = router;
