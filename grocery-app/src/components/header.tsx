import { ShoppingCart, Search, MapPin, User, Clock, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Base store location (Panvel)
const BASE_LOCATION = { lat: 18.968322, lon: 73.131884 };

// Utility: Haversine distance formula (in km)
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function Header() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // 🧠 Local state
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState(() => {
    try {
      const saved = localStorage.getItem("deliveryLocation");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [showModal, setShowModal] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [showSweetMessage, setShowSweetMessage] = useState(false);
  const modalRef = useRef(null);

  // 🔒 Close modal on Escape
  useEffect(() => {
    const handleKey = (e) => e.key === "Escape" && setShowModal(false);
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // 🖱️ Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (showModal && modalRef.current && !modalRef.current.contains(e.target)) {
        setShowModal(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showModal]);

  // 📦 Save location to state + localStorage
  const saveLocation = (loc) => {
    setLocation(loc);
    localStorage.setItem("deliveryLocation", JSON.stringify(loc));
    setShowModal(false);
  };

  // 🧹 Clear location
  const clearLocation = () => {
    setLocation(null);
    localStorage.removeItem("deliveryLocation");
  };

  // 📍 Get and validate user’s current location
  const handleUseCurrentLocation = async () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const distance = haversineDistance(
          BASE_LOCATION.lat,
          BASE_LOCATION.lon,
          latitude,
          longitude
        );

        // 🚫 Out of range
        if (distance > 10) {
          setGeoLoading(false);
          setShowSweetMessage(true);
          setTimeout(() => setShowSweetMessage(false), 10000);
          return;
        }

        // ✅ Within delivery range → fetch readable address
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();
          const name =
            data?.address?.suburb ||
            data?.address?.neighbourhood ||
            data?.address?.village ||
            data?.address?.town ||
            data?.address?.city ||
            data?.display_name ||
            "Your Location";

          saveLocation({ label: name, coords: { lat: latitude, lon: longitude } });
        } catch (err) {
          console.error("Address fetch error:", err);
          alert("Unable to fetch address. Please try again.");
        } finally {
          setGeoLoading(false);
        }
      },
      (err) => {
        setGeoLoading(false);
        alert("Unable to access location: " + err.message);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleAccountClick = () => (!user ? navigate("/login") : navigate("/account"));
  const handleCartClick = () => (!user ? navigate("/login") : navigate("/cart"));

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm border-b border-gray-200">
      {/* 🌿 Top Bar */}
      <div className="bg-primary text-primary-foreground py-2 px-4">
        <div className="container mx-auto flex justify-between items-center text-sm">
          {/* 📍 Location Selector */}
          <div
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 cursor-pointer group transition"
          >
            <div className="flex items-center gap-1 bg-white/15 px-3 py-1.5 rounded-full hover:bg-white/25 transition">
              <MapPin size={16} className="text-yellow-300" />
              <div className="flex flex-col leading-tight">
                <span className="text-[11px] text-gray-200 tracking-wide">
                  Deliver to
                </span>
                <span className="text-sm font-medium group-hover:text-yellow-200 transition">
                  {location ? location.label.split(",")[0] : "Select Location"}
                </span>
              </div>
            </div>
          </div>

          {/* 🚚 Delivery ETA */}
          <div className="flex items-center gap-1 text-gray-100">
            <Clock size={16} />
            <span>Delivery in 10 min</span>
          </div>
        </div>
      </div>

      {/* 🏪 Main Header */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <div onClick={() => navigate("/")} className="cursor-pointer">
            <h1 className="text-2xl font-bold text-primary">
              <span className="text-accent">Orgo</span>Basket
            </h1>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-accent shadow-sm"
              />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-6">
            <button
              onClick={handleAccountClick}
              className="flex items-center gap-2 hover:text-accent transition"
            >
              <User size={24} />
              <span className="hidden sm:inline text-sm">
                {user ? user.name || "Account" : "Login"}
              </span>
            </button>

            <button
              onClick={handleCartClick}
              className="relative flex items-center gap-2 hover:text-accent transition"
            >
              <ShoppingCart size={24} />
              <span className="hidden sm:inline text-sm">Cart</span>
              <span className="absolute -top-2 -right-2 bg-accent text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                0
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 📍 Location Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            ref={modalRef}
            className="relative w-full max-w-md bg-white rounded-2xl shadow-xl p-6 z-10"
          >
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-primary">
                <MapPin size={20} className="text-accent" /> Choose your delivery location
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              {location && (
                <div className="p-3 rounded-lg bg-gray-50 border border-gray-200">
                  <p className="text-sm font-medium text-gray-800">{location.label}</p>
                  <button
                    onClick={clearLocation}
                    className="mt-1 text-xs text-red-500 underline hover:text-red-600 transition"
                  >
                    Clear Location
                  </button>
                </div>
              )}

              <button
                onClick={handleUseCurrentLocation}
                disabled={geoLoading}
                className="w-full py-2.5 rounded-full bg-gradient-to-r from-accent to-primary text-white font-medium shadow hover:opacity-90 transition"
              >
                {geoLoading ? "Fetching location..." : "📍 Use Current Location"}
              </button>

              <p className="text-xs text-gray-500 text-center">
                Delivery available only within{" "}
                <span className="font-medium">10 km</span> of our base location.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 💌 Sweet Message */}
      {showSweetMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            onClick={() => setShowSweetMessage(false)}
            className="absolute inset-0 bg-black/40"
          ></div>
          <div className="relative bg-white rounded-xl shadow-xl p-6 max-w-sm text-center z-10 animate-fade-in">
            <h2 className="text-lg font-semibold text-primary mb-2">
              We’re not available in your area 😔
            </h2>
            <p className="text-sm text-gray-600">
              But don’t worry — we’re working hard to reach your neighborhood soon! 🍃
            </p>
            <button
              onClick={() => setShowSweetMessage(false)}
              className="mt-4 px-4 py-2 bg-accent text-white rounded-full hover:opacity-90 transition"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
