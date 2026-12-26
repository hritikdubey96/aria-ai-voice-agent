
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Order = require("./models/Order");

const sampleOrders = [
  {
    orderId: "ORD-101",
    customerName: "Priya Sharma",
    phone: "4321",
    product: "Vitamin C Serum (30ml)",
    amount: 699,
    paymentMethod: "Prepaid",
    status: "Out for Delivery",
    trackingNumber: "BD-982103",
    notes: "BlueDart. Expected by 6 PM today."
  },
  {
    orderId: "ORD-102",
    customerName: "Rahul Verma",
    phone: "8890",
    product: "Hydrating Sunscreen SPF 50",
    amount: 499,
    paymentMethod: "Prepaid",
    status: "Delivered",
    trackingNumber: "DL-441029",
    notes: "Delhivery. Delivered 14 days ago."
  },
  {
    orderId: "ORD-103",
    customerName: "Ananya Patel",
    phone: "1177",
    product: "Green Tea Face Wash + Toner",
    amount: 850,
    paymentMethod: "COD",
    status: "Processing",
    trackingNumber: null,
    notes: "Ordered 3 hours ago."
  },
  {
    orderId: "ORD-104",
    customerName: "Karan Mehta",
    phone: "5602",
    product: "Night Repair Cream",
    amount: 1250,
    paymentMethod: "Prepaid",
    status: "Delivered",
    trackingNumber: "BD-982377",
    notes: "BlueDart. Delivered 3 days ago."
  },
  {
    orderId: "ORD-105",
    customerName: "Sneha Iyer",
    phone: "7345",
    product: "Skincare Gift Box",
    amount: 2799,
    paymentMethod: "Prepaid",
    status: "Shipped",
    trackingNumber: "DL-441506",
    notes: "Delhivery. Expected in 2 days."
  },
  {
    orderId: "ORD-106",
    customerName: "Imran Khan",
    phone: "2468",
    product: "Rose Toner (glass bottle)",
    amount: 450,
    paymentMethod: "COD",
    status: "Delivered",
    trackingNumber: "BD-982410",
    notes: "BlueDart. Delivered yesterday."
  }
];

const seedOrders = async () => {
  try {
    await connectDB();

    const operations = sampleOrders.map((order) => ({
      updateOne: {
        filter: { orderId: order.orderId },
        update: { $set: order },
        upsert: true
      }
    }));

    const result = await Order.bulkWrite(operations);

    console.log("Sample orders seeded successfully!");
    console.log("Inserted:", result.upsertedCount);
    console.log("Updated:", result.modifiedCount);

  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedOrders();
