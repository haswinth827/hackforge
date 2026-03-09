const mongoose = require("mongoose");

const DoctorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  specialty: {
    type: String,
    required: true
  },
  symptoms: {
    type: [String],
    required: true
  },
  hospital: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  },
  location: {
    lat: Number,
    lng: Number
  }
});

module.exports = mongoose.model("Doctor", DoctorSchema);
