
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const callRoutes = require("./routes/callRoutes");

const orderRoutes = require("./routes/orderRoutes");

app.use("/api/orders", orderRoutes);

const verificationRoutes = require("./routes/verificationRoutes");

app.use("/api", verificationRoutes);

const orderDetailsRoutes = require("./routes/orderDetailsRoutes");

app.use("/api/orders", orderDetailsRoutes);

const cancelOrderRoutes = require("./routes/cancelOrderRoutes");

app.use("/api/orders", cancelOrderRoutes);

const handoffRoutes = require("./routes/handoffRoutes");

app.use("/api", handoffRoutes);

app.use("/api/calls", callRoutes);

// Test Route
app.get("/", (req, res) => {
  res.send("ARIA AI Voice Agent API is running!");
});

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`ARIA server running on port ${PORT}`);
  });
};

startServer();
