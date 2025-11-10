import {
  ShoppingCart,
  Search,
  MapPin,
  User,
  Clock,
  X,
} from "lucide-react";
import {
  useState,
  useEffect,
  useRef,
  useCallback,
  // MutableRefObject,
} from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLoadScript } from "@react-google-maps/api";
import logo from "../assets/images/logo.png";
import { getUserCart } from "@/api/addToCartAPI";
import { searchProducts } from "@/api/products";

// 🏠 Base store location (Panvel)
const BASE_LOCATION = { lat: 18.968322, lng: 73.131884 };

// 📏 Utility: Haversine distance (in km)
function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

interface LocationType {
  label: string;
  coords: {
    lat: number;
    lng: number;
  };
}

export default function Header() {
  const navigate = useNavigate();
  const { user } = useAuth() as any;

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [location, setLocation] = useState<LocationType | null>(() => {
    try {
      const saved = localStorage.getItem("deliveryLocation");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [cartCount, setCartCount] = useState<number>(0);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showMapModal, setShowMapModal] = useState<boolean>(false);
  const [geoLoading, setGeoLoading] = useState<boolean>(false);
  const [showSweetMessage, setShowSweetMessage] = useState<boolean>(false);
  const [markerPosition, setMarkerPosition] = useState<{ lat: number; lng: number }>(BASE_LOCATION);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);

  // 🧠 Load Google Maps
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: "AIzaSyDi2mEBdRt6R6v-JUrUHEb_8YZMpfdVIL4",
    libraries: ["places", "marker"],
  });

  // 🛒 Fetch Cart Count
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "null");
    const userId = userData?.id?.userId;
    if (!userId) return;

    const fetchCartCount = async () => {
      try {
        const res = await getUserCart(userId);
        setCartCount(res.length || 0);
      } catch (error) {
        console.error("Error fetching cart count:", error);
      }
    };
    fetchCartCount();
  });
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (searchQuery.trim().length > 1) {
        try {
          setIsSearching(true);
          const results = await searchProducts(searchQuery);
          setSearchResults(results);
        } catch (error) {
          console.error("Error searching products:", error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);


  // 🧠 Close modal on Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowModal(false);
        setShowMapModal(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // 🖱️ Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        setShowModal(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showModal]);

  // 📦 Save location
  const saveLocation = (loc: LocationType) => {
    setLocation(loc);
    localStorage.setItem("deliveryLocation", JSON.stringify(loc));
    setShowModal(false);
    setShowMapModal(false);
  };

  // 🧹 Clear location
  const clearLocation = () => {
    setLocation(null);
    localStorage.removeItem("deliveryLocation");
  };

  // 📍 Use current location
  const handleUseCurrentLocation = async () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported by your browser.");
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const distance = haversineDistance(
          BASE_LOCATION.lat,
          BASE_LOCATION.lng,
          latitude,
          longitude
        );

        if (distance > 10) {
          setGeoLoading(false);
          setShowSweetMessage(true);
          setTimeout(() => setShowSweetMessage(false), 6000);
          return;
        }

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();
          const name =
            data?.address?.suburb ||
            data?.address?.village ||
            data?.address?.town ||
            data?.address?.city ||
            data?.display_name ||
            "Your Location";
          saveLocation({
            label: name,
            coords: { lat: latitude, lng: longitude },
          });
        } catch (err) {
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

  // 🗺️ Initialize and handle pin selection
  const initMap = useCallback(() => {
    if (!isLoaded || !mapContainerRef.current) return;

    const map = new google.maps.Map(mapContainerRef.current, {
      center: markerPosition,
      zoom: 13,
      mapId: "DEMO_MAP_ID",
    });
    mapRef.current = map;

    const advancedMarker = new google.maps.marker.AdvancedMarkerElement({
      position: markerPosition,
      map,
      gmpDraggable: true,
      title: "Drag or click to select location",
    });
    markerRef.current = advancedMarker;

    // Drag event
    advancedMarker.addListener("dragend", (e: any) => {
      const pos = e.latLng;
      if (pos) {
        setMarkerPosition({ lat: pos.lat(), lng: pos.lng() });
      }
    });

    // Click event for pin placement
    map.addListener("click", (e: google.maps.MapMouseEvent) => {
      if (e.latLng) {
        const pos = e.latLng;
        setMarkerPosition({ lat: pos.lat(), lng: pos.lng() });
        advancedMarker.position = pos;
      }
    });
  }, [isLoaded, markerPosition]);

  useEffect(() => {
    if (showMapModal && isLoaded) {
      setTimeout(initMap, 200);
    }
  }, [showMapModal, isLoaded, initMap]);

  // ✅ Confirm map selection
  const handleConfirmMapSelection = async () => {
    const distance = haversineDistance(
      BASE_LOCATION.lat,
      BASE_LOCATION.lng,
      markerPosition.lat,
      markerPosition.lng
    );
    if (distance > 10) {
      setShowSweetMessage(true);
      setTimeout(() => setShowSweetMessage(false), 6000);
      return;
    }

    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${markerPosition.lat}&lon=${markerPosition.lng}&format=json`
    );
    const data = await res.json();
    const name =
      data?.address?.suburb ||
      data?.address?.village ||
      data?.address?.town ||
      data?.address?.city ||
      data?.display_name ||
      "Selected Location";

    saveLocation({ label: name, coords: markerPosition });
  };

  const handleAccountClick = () =>
    !user ? navigate("/login") : navigate("/account");
  const handleCartClick = () =>
    !user ? navigate("/login") : navigate("/cart");

  return (
    <header className="fixed sticky top-0 z-50 bg-white shadow-md">
      {/* Top Bar */}
      <div className="bg-primary text-primary-foreground py-2 px-4">
        <div className="container mx-auto flex justify-between items-center text-sm">
          <div
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 cursor-pointer"
          >
            <MapPin size={16} />
            <span>
              Deliver to:{" "}
              <b>
                {location ? location.label.split(",")[0] : "Select Location"}
              </b>
            </span>
          </div>

          <div className="flex items-center gap-1">
            <Clock size={16} />
            <span>Delivery in 10 min</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-5 py-1.5">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <div
            onClick={() => navigate("/")}
            className="cursor-pointer flex items-center space-x-4"
          >
            <img src={logo} alt="OrgoBasket Logo" className="h-15 w-20 object-contain" />
            <h1 className="text-2xl font-bold text-primary leading-tight">
              <span className="text-accent block">Orgo</span>
              Basket
            </h1>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-2xl relative">  {/* 👈 Added relative here */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search for products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 pl-10 border border-border rounded-full focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <Search className="absolute left-3 top-2.5 text-muted-foreground" size={20} />
            </div>

            {/* Dropdown */}
            {searchResults.length > 0 && (
              <div
                className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-80 overflow-y-auto z-50"
              >
                {searchResults.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => {
                      navigate(`/product/${product.id}`);
                      setSearchQuery("");
                      setSearchResults([]);
                    }}
                    className="flex items-center gap-3 p-3 hover:bg-gray-100 cursor-pointer transition"
                  >
                    {/* {product?.defaultVariant?.images?.[0] ? (
                      <img
                        src={product.defaultVariant.images[0]}
                        alt={product.name}
                        className="w-10 h-10 rounded-md object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-gray-200 rounded-md" />
                    )} */}

                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-800">{product.name}</span>
                      <span className="text-xs text-gray-500">
                        {product.categoryName || "Uncategorized"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Searching... */}
            {isSearching && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-center text-sm text-gray-500">
                Searching...
              </div>
            )}
          </div>


          {/* Actions */}
          <div className="flex items-center gap-6">
            <button
              onClick={handleAccountClick}
              className="flex items-center gap-2 hover:text-accent transition"
            >
              <User size={24} />
              <span className="hidden sm:inline text-sm font-medium">
                {user ? user?.id?.name || "Account" : "Login"}
              </span>
            </button>

            <button
              onClick={handleCartClick}
              className="relative flex items-center gap-2 hover:text-accent transition"
            >
              <ShoppingCart size={24} />
              <span className="hidden sm:inline text-sm font-medium">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-accent text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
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
                <MapPin size={20} className="text-accent" /> Choose your
                delivery location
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
                  <p className="text-sm font-medium text-gray-800">
                    {location.label}
                  </p>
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
                {geoLoading
                  ? "Fetching location..."
                  : "📍 Use Current Location"}
              </button>

              <button
                onClick={() => {
                  setShowModal(false);
                  setShowMapModal(true);
                }}
                className="w-full py-2.5 rounded-full bg-gray-100 text-gray-800 font-medium border border-gray-200 hover:bg-gray-200 transition"
              >
                🗺️ Select on Map
              </button>

              <p className="text-xs text-gray-500 text-center">
                Delivery available only within{" "}
                <span className="font-medium">10 km</span> radius.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 🗺️ Map Modal */}
      {showMapModal && isLoaded && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowMapModal(false)}
          />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-3xl h-[70vh] z-10 overflow-hidden">
            <div className="flex items-center justify-between p-3 border-b">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-primary">
                <MapPin size={20} className="text-accent" /> Select on Map
              </h3>
              <button
                onClick={() => setShowMapModal(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div ref={mapContainerRef} className="w-full h-full" />

            <div className="absolute bottom-4 left-0 right-0 flex justify-center">
              <button
                onClick={handleConfirmMapSelection}
                className="px-6 py-2 bg-accent text-white rounded-full hover:opacity-90 shadow-lg transition"
              >
                ✅ Confirm Selected Location
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 💌 Sweet Message */}
      {showSweetMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40" />
          <div className="relative bg-white rounded-xl shadow-xl p-6 max-w-sm text-center z-10">
            <h2 className="text-lg font-semibold text-primary mb-2">
              We’re not available in your area 😔
            </h2>
            <p className="text-sm text-gray-600">
              But don’t worry — we’re working hard to reach your neighborhood
              soon! 🍃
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
