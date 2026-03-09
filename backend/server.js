const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

// Routes
const searchRoute = require("./routes/search");
const seedRoute = require("./routes/seed");
const transportRoute = require("./routes/transport");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.log("MongoDB Error ❌", err));

// Test route
app.get("/", (req, res) => {
  res.send("Hapido Backend Running 🚀");
});

// API routes
app.use("/api/search", searchRoute);
app.use("/api/seed", seedRoute);
app.use("/api/transport", transportRoute);

// Server start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
