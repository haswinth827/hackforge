const express = require("express");
const router = express.Router();
const Doctor = require("../models/Doctor");

router.get("/", async (req, res) => {
  await Doctor.deleteMany({});

  await Doctor.insertMany([
    {
      name: "Dr. Suresh Kumar",
      specialty: "Orthopedic",
      symptoms: ["knee pain", "joint pain", "leg pain"],
      hospital: "ABC Ortho Care",
      city: "Coimbatore",
      location: { lat: 11.0168, lng: 76.9558 }
    },
    {
      name: "Dr. Priya Raman",
      specialty: "Cardiologist",
      symptoms: ["chest pain", "heart problem", "breath issue"],
      hospital: "Heart Care Hospital",
      city: "Coimbatore",
      location: { lat: 10.0200, lng: 76.9400 }
    }
  ]);

  res.send("Doctor data inserted successfully ✅");
});

module.exports = router;
