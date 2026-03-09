const express = require("express");
const router = express.Router();
const Doctor = require("../models/Doctor");

// Search doctor by symptom + city
router.post("/", async (req, res) => {
  const { symptom, city } = req.body;

  try {
    const doctors = await Doctor.find({
      city: city,
      symptoms: { $in: [symptom.toLowerCase()] }
    });

    res.json(doctors);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
