
const mongoose = require("mongoose");

const transcriptSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant", "tool", "system"],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const callSchema = new mongoose.Schema(
  {
    callId: {
      type: String,
      unique: true,
      sparse: true,
    },

    customerIntent: {
      type: String,
      default: "General Support",
    },

    orderId: {
      type: String,
      default: null,
    },

    customerVerified: {
      type: Boolean,
      default: false,
    },

    resolutionStatus: {
      type: String,
      enum: ["Resolved", "Unresolved", "Pending"],
      default: "Pending",
    },

    toolsUsed: {
      type: [String],
      default: [],
    },

    humanHandoffStatus: {
      type: String,
      enum: ["Not Requested", "Pending", "Completed"],
      default: "Not Requested",
    },

    language: {
      type: String,
      default: "Auto",
    },

    customerSentiment: {
      type: String,
      enum: ["Positive", "Neutral", "Negative", "Unknown"],
      default: "Unknown",
    },

    voiceSettings: {
      speed: { type: Number, default: 1 },
      tone: { type: String, default: "Friendly" },
      replyLength: { type: String, default: "Short" },
    },

    summary: {
      type: String,
      default: "",
    },

    duration: {
      type: Number,
      default: 0,
    },

    transcript: {
      type: [transcriptSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Call", callSchema);
