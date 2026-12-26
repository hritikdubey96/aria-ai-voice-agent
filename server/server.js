
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
const orderRoutes = require("./routes/orderRoutes");

app.use("/api/orders", orderRoutes);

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
