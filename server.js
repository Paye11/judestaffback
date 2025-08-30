const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
const User = require("./models/User");
// Import routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const courtRoutes = require("./routes/courtRoutes");
const staffRoutes = require("./routes/staffRoutes");
const settingsRoutes = require("./routes/settingsRoutes");

const app = express();
const PORT = process.env.PORT || 3000;
// Middleware
const allowedOrigins = [
  "https://judestafffront.vercel.app", // Your deployed frontend URL
];
const corsOptions = {
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"], // Specify allowed methods
  credentials: true, // Allow cookies and authentication credentials to be sent
};

app.use(cors(corsOptions));
app.use(express.json());

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI;
mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log("✅ Connected to MongoDB");

    // 🔹 Seed default admin if no users exist
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      const admin = new User({
        username: "admin",
        password: "admin123",
        name: "Administrator",
      });
      await admin.save();
      console.log("👑 Default admin user created: admin / admin123");
    } else {
      console.log("ℹ️ Users already exist, skipping seeding.");
    }
  })
  .catch((error) => {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  });

// API Routes
app.get("/", (req, res) => {
  res.send("Welcome to the API");
});
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/courts", courtRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/settings", settingsRoutes);


app.use((error, req, res, next) => {
  console.error("❌ Internal error:", error);
  res.status(500).json({ message: "Internal server error" });
});


app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

// Export the handler for Vercel
module.exports = app;