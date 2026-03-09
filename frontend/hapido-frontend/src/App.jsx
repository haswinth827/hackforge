import { useState, useEffect } from "react";
import axios from "axios";
import Login from "./Login";

function App() {
  // 🔐 Login state
  const [loggedIn, setLoggedIn] = useState(false);

  // 🔍 Doctor search states
  const [symptom, setSymptom] = useState("");
  const [city, setCity] = useState("");
  const [doctors, setDoctors] = useState([]);

  // 📍 User GPS location
  const [userLocation, setUserLocation] = useState(null);

  // 🚑 Transport states
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [transport, setTransport] = useState(null);

  // ✅ Check login on refresh
  useEffect(() => {
    const isLogged = localStorage.getItem("hapido_login");
    if (isLogged === "true") {
      setLoggedIn(true);
    }
  }, []);

  // 🔓 Login handler
  const handleLogin = () => {
    localStorage.setItem("hapido_login", "true");
    setLoggedIn(true);
  };

  // 🔒 Logout handler
  const handleLogout = () => {
    localStorage.removeItem("hapido_login");
    setLoggedIn(false);
  };

  // 📍 GET USER LIVE LOCATION (CORRECT PLACE)
  const getUserLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      },
      () => {
        alert("Location permission denied");
      }
    );
  };

  // 🔍 Search doctor API
  const searchDoctor = async () => {
    try {
      const res = await axios.post("http://localhost:5000/api/search", {
        symptom,
        city,
      });
      setDoctors(res.data);
      setSelectedDoctor(null);
      setTransport(null);
    } catch (err) {
      alert("Backend not reachable. Check server.");
    }
  };

  // 🚑 TRANSPORT USING LIVE GPS + OSM
  const getTransport = async () => {
    try {
      if (!userLocation) {
        alert("Please allow location first");
        return;
      }

      const destination =
        selectedDoctor.hospital + ", " + city + ", Tamil Nadu, India";

      const res = await axios.post("http://localhost:5000/api/transport", {
        originCoords: userLocation,
        destination,
      });

      setTransport(res.data);
    } catch (err) {
      alert("OSM distance error");
    }
  };

  // 🔐 Show login page first
  if (!loggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  // 🏥 Main App UI
  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>Hapido – Find Doctor</h1>
        <button onClick={handleLogout}>Logout</button>
      </div>

      {/* Search section */}
      <input
        placeholder="Enter symptom (eg: knee pain)"
        value={symptom}
        onChange={(e) => setSymptom(e.target.value)}
        style={{ padding: "8px", width: "250px" }}
      />
      <br /><br />

      <input
        placeholder="Enter city"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        style={{ padding: "8px", width: "250px" }}
      />
      <br /><br />

      <button onClick={searchDoctor} style={{ padding: "10px 20px" }}>
        Search Doctor
      </button>

      <br /><br />

      {/* 📍 Location button */}
      <button onClick={getUserLocation}>
        📍 Use My Current Location
      </button>

      {userLocation && (
        <p style={{ fontSize: "12px" }}>
          Location detected ✅
        </p>
      )}

      <hr />

      {/* Doctor list */}
      {doctors.map((doc) => (
        <div
          key={doc._id}
          style={{
            border: "1px solid #ccc",
            padding: "10px",
            marginBottom: "10px",
          }}
        >
          <h3>{doc.name}</h3>
          <p>{doc.specialty}</p>
          <p>{doc.hospital}</p>

          <button
            onClick={() => {
              setSelectedDoctor(doc);
              setTransport(null);
            }}
          >
            Book Transport
          </button>
        </div>
      ))}

      {/* 🚑 Transport UI */}
      {selectedDoctor && (
        <div
          style={{
            marginTop: "20px",
            padding: "15px",
            border: "2px solid #000",
          }}
        >
          <h3>🚑 Transport Options</h3>
          <p>
            <b>Doctor:</b> {selectedDoctor.name}
          </p>

          {!transport ? (
            <button onClick={getTransport}>
              Check Transport (Live GPS)
            </button>
          ) : (
            <>
              <p>Distance: {transport.distanceKm} km</p>
              <p>ETA: {transport.etaMin} mins</p>
              <ul>
                <li>🛺 Auto: ₹{transport.costs.auto}</li>
                <li>🚗 Car: ₹{transport.costs.car}</li>
                <li>🚑 Ambulance: ₹{transport.costs.ambulance}</li>
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
