const express = require("express");
const axios = require("axios");
const router = express.Router();

// 📍 Convert place name → coordinates (Nominatim)
async function getCoords(place) {
  const res = await axios.get(
    "https://nominatim.openstreetmap.org/search",
    {
      params: {
        q: place,
        format: "json",
        limit: 1,
      },
      headers: {
        "User-Agent": "hapido-app",
      },
    }
  );

  if (!res.data || res.data.length === 0) {
    throw new Error("Location not found: " + place);
  }

  return {
    lat: Number(res.data[0].lat),
    lon: Number(res.data[0].lon),
  };
}

// 🚑 TRANSPORT ROUTE
router.post("/", async (req, res) => {
  try {
    let { origin, destination, originCoords } = req.body;

    if (!destination) {
      return res.status(400).json({ error: "Destination missing" });
    }

    // ===============================
    // 🔥 START COORDS (LIVE GPS OR TEXT)
    // ===============================
    let startCoords;

    if (originCoords && originCoords.lat && originCoords.lon) {
      startCoords = {
        lat: Number(originCoords.lat),
        lon: Number(originCoords.lon),
      };
    } else if (origin) {
      startCoords = await getCoords(origin);
    } else {
      return res.status(400).json({ error: "Origin missing" });
    }

    // ===============================
    // 🔥 DESTINATION WITH FALLBACK
    // ===============================
    let destCoords;
    try {
      // Try exact hospital first
      destCoords = await getCoords(destination);
    } catch (e) {
      // Fallback to city-level routing
      const cityOnly = destination.split(",")[1];
      destCoords = await getCoords(cityOnly + ", Tamil Nadu, India");
    }

    // ===============================
    // 🚗 OSRM ROUTING
    // ===============================
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${startCoords.lon},${startCoords.lat};${destCoords.lon},${destCoords.lat}?overview=false`;

    const routeRes = await axios.get(osrmUrl);

    if (
      !routeRes.data ||
      !routeRes.data.routes ||
      routeRes.data.routes.length === 0
    ) {
      return res.status(500).json({ error: "Route not found" });
    }

    const route = routeRes.data.routes[0];

    const distanceKm = (route.distance / 1000).toFixed(1);
    const etaMin = Math.round(route.duration / 60);

    // 💰 Cost estimation
    const costs = {
      auto: Math.round(distanceKm * 15),
      car: Math.round(distanceKm * 22),
      ambulance: Math.round(distanceKm * 50),
    };

    res.json({
      distanceKm,
      etaMin,
      costs,
    });
  } catch (err) {
    console.error("OSM ERROR 👉", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
