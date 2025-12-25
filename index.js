// ===============================
// Imports & Configuration
// ===============================
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

// Load environment variables from .env file
dotenv.config();

// ===============================
// Stripe Setup
// ===============================
const stripeSec = process.env.STRIPE_KEY;

// Ensure Stripe secret key exists
if (!stripeSec) {
  console.error("❌ Stripe key is missing in environment variables");
  throw new Error("Stripe key is missing");
}

// Initialize Stripe with secret key
const stripe = require("stripe")(stripeSec);

// ===============================
// Express App Setup
// ===============================
const app = express();

// Enable CORS (fixed typo: origin)
app.use(cors({ origin: true }));

// Parse incoming JSON requests
app.use(express.json());

// ===============================
// Health Check Route
// ===============================
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Server is running successfully 🚀",
  });
});

// ===============================
// Create Payment Intent Route
// ===============================
app.post("/payment/create", async (req, res) => {
  try {
    // Stripe expects amount in the smallest currency unit (cents)
    const total = Number(req.query.total);

    // Validate payment amount
    if (!total || total <= 0) {
      return res.status(403).json({
        message: "Payment amount must be greater than zero (0).",
      });
    }

    // Create a payment intent in Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: total,
      currency: "usd",
    });

    // Send client secret back to frontend
    res.status(200).json({
      clientPaymentSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error("❌ Stripe payment error:", error);

    // Prevent server crash
    res.status(500).json({
      message: "Internal server error while creating payment",
    });
  }
});

// ===============================
// Start Server
// ===============================
const PORT = 5000;

app.listen(PORT, (err) => {
  if (err) {
    console.error("❌ Server failed to start:", err);
    return;
  }
  console.log(`✅ Amazon server running on http://localhost:${PORT}`);
});
