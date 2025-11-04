"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Trash2,
  ShoppingCart,
  Plus,
  Minus,
  ArrowLeft,
  MapPin,
  User,
  Mail,
  Phone,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Swal from "sweetalert2";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import axiosInstance from "@/Service/axiosInstance";
import { motion } from "framer-motion";

type CustomerDetails = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
  location: { label: string; coords: { lat: number | null; lng: number | null } };
}

declare global {
  interface Window {
    Razorpay: any;
  }
}
// ✅ Move this OUTSIDE component
const libraries: ("places")[] = ["places"];

type BackendOfferRaw = {
  id: number;
  product?: any;
  actualPrice?: number;
  offerPrice?: number;
  minCartValue?: number;
  active?: boolean;
};

type Offer = {
  id: number;
  offerName: string;
  minCartValue: number;
  offerProductName: string;
  offerPrice: number;
  offerImage?: string;
};

type CartItem = {
  id: number | string;
  name?: string;
  productName?: string;
  price: number;
  quantity: number;
  image?: string;
  imageUrl?: string;
  category?: string;
};

const BASE_LOCATION = { lat: 18.968322, lng: 73.131884 };
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8181/backend";

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const getViewUrl = (image?: string) => {
  if (!image) return "/placeholder.jpg";
  if (image.startsWith("http") || image.startsWith("data:")) return image;
  const fileName = image.replace(/^\/?uploads\//, "").trim();
  return `${BASE_URL}/file/download/${fileName}`;
};

function CartItemCard({ item, onDecrease, onIncrease, onRemove }: any) {
  return (
    <Card className="p-4 sm:p-6 hover:shadow-lg transition-shadow">
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
        <div className="flex-shrink-0">
          <img
            src={getViewUrl(item.image || item.imageUrl)}
            alt={item.name || item.productName}
            className="w-full sm:w-24 h-40 sm:h-24 object-cover rounded-lg bg-slate-200"
          />
        </div>
        <div className="flex-grow flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2 sm:mb-3">
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                {item.name || item.productName}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 capitalize">{item.category}</p>
            </div>
            <button
              onClick={() => onRemove(item.id)}
              className="text-slate-400 hover:text-red-600 transition-colors ml-2 flex-shrink-0"
              aria-label="Remove item"
            >
              <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mt-3 sm:mt-4">
            <p className="text-lg sm:text-xl font-bold text-slate-900">₹{item.price.toLocaleString()}</p>
            <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1">
              <button onClick={() => onDecrease(item.id)} className="p-1 hover:bg-slate-200 rounded transition-colors">
                <Minus className="w-4 h-4 text-slate-600" />
              </button>
              <span className="w-8 text-center font-semibold text-slate-900 text-sm">{item.quantity}</span>
              <button onClick={() => onIncrease(item.id)} className="p-1 hover:bg-slate-200 rounded transition-colors">
                <Plus className="w-4 h-4 text-slate-600" />
              </button>
            </div>
            <p className="text-base sm:text-lg font-semibold text-slate-900 sm:min-w-24 sm:text-right">₹{(item.price * item.quantity).toLocaleString()}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function AddToCart() {
  const { cart, removeFromCart, clearCart, increaseQuantity, decreaseQuantity, user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<CustomerDetails>({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    zipCode: "",
    location: { label: "", coords: { lat: null, lng: null } },
  });

  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [marker, setMarker] = useState<{ lat: number; lng: number }>(BASE_LOCATION);
  const [showSweetMessage, setShowSweetMessage] = useState(false);

  const { isLoaded } = useLoadScript({ googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "" });

  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [userId, setUserId] = useState<any>(null);

  useEffect(() => {
    // Try to fill form name/email from localStorage -> fallback to context user
    const raw = localStorage.getItem("user");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const uid = (parsed && (parsed.userId ?? parsed.id ?? (parsed.id?.userId ?? null))) ?? null;
        setUserId(uid ?? parsed?.userId ?? parsed?.id ?? null);
        setFormData((prev) => ({
          ...prev,
          name: parsed?.name ?? prev.name,
          email: parsed?.email ?? prev.email,
          phone: parsed?.phone ?? prev.phone,
        }));
      } catch {
        if (user?.id) {
          setUserId(user.id);
          setFormData((prev) => ({ ...prev, name: user.name ?? prev.name, email: user.email ?? prev.email, phone: user.phone ?? prev.phone }));
        }
      }
    } else if (user?.id) {
      setUserId(user.id);
      setFormData((prev) => ({ ...prev, name: user.name ?? prev.name, email: user.email ?? prev.email, phone: user.phone ?? prev.phone }));
    }
  }, [user]);

  // ADDRESSES
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>("");

  const getUserId = () => {
    // robust extraction: userId from state, local user object, or nested shapes
    try {
      const raw = localStorage.getItem("user");
      const r = raw ? JSON.parse(raw) : user;
      if (!r) return null;
      if (typeof r === "number" || typeof r === "string") return r;
      if (typeof r === "object") {
        if (r.userId && (typeof r.userId === "number" || typeof r.userId === "string")) return r.userId;
        if (r.id && (typeof r.id === "number" || typeof r.id === "string")) return r.id;
        // case where id is embedded object like { id: { userId: 1 } }
        if (r.id && typeof r.id === "object" && (r.id.userId || r.id.id)) return r.id.userId ?? r.id.id;
      }
      return null;
    } catch {
      return user?.id ?? null;
    }
  };

  const fetchAddresses = async () => {
    const uid = getUserId();
    if (!uid) {
      return;
    }
    try {
      const res = await axiosInstance.get(`/api/user/${uid}/addresses`);
      const data = res?.data ?? [];
      // Accept either array or { addresses: [...] } wrapper
      setAddresses(Array.isArray(data) ? data : data?.addresses ?? []);
    } catch (err) {
      console.error("Error fetching addresses:", err);
    }
  };

  useEffect(() => {
    fetchAddresses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    if (!selectedAddress) return;
    const addr = addresses.find((a) => String(a.id) === String(selectedAddress));
    if (addr) {
      setFormData((prev) => ({
        ...prev,
        name: addr.fullName ?? prev.name,
        address: `${addr.street ?? ""}${addr.street && addr.city ? ", " : ""}${addr.city ?? ""}${addr.state ? ", " + addr.state : ""}`,
        city: addr.city ?? prev.city,
        zipCode: addr.pincode ?? prev.zipCode,
        phone: addr.phone ?? prev.phone,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAddress]);

  // ADD ADDRESS
  const handleAddAddress = async () => {
    if (!newAddress.fullName || !newAddress.street) {
      Swal.fire({ icon: "warning", title: "Please fill all required fields" });
      return;
    }

    const uid = getUserId();
    if (!uid) {
      Swal.fire({ icon: "error", title: "User not identified. Please login." });
      return;
    }

    try {
      setLoading(true);
      await axiosInstance.post(`/api/user/${uid}/addresses`, newAddress);
      Swal.fire({ icon: "success", title: "Address added successfully!", confirmButtonColor: "#0f766e" });
      setShowAddModal(false);
      setNewAddress({ fullName: "", street: "", city: "", state: "", pincode: "" });
      await fetchAddresses();
    } catch (err) {
      console.error("Failed to add address:", err);
      Swal.fire({ icon: "error", title: "Failed to add address" });
    } finally {
      setLoading(false);
    }
  };

  // TOTALS
  const totalItems = useMemo(() => cart.reduce((s: number, i: any) => s + i.quantity, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((s: number, i: any) => s + i.price * i.quantity, 0), [cart]);
  const discount = subtotal > 5000 ? Math.round(subtotal * 0.1) : 0;
  const coins = Math.floor(subtotal / 100);
  const total = subtotal - discount;

  // OFFERS
  const [offers, setOffers] = useState<Offer[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [offerItem, setOfferItem] = useState<CartItem | null>(null);
// ✅ Helper: Convert backend image path to full URL
const getProductImageUrl = (image?: string) => {
  if (!image) return "/placeholder.svg";
  if (image.startsWith("http") || image.startsWith("data:")) return image;

  const BASE_URL =
    import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8181/backend";
  return `${BASE_URL}/file/download/${image.replace(/^\/?uploads\//, "")}`;
};

// ✅ Fetch Active Offers
useEffect(() => {
  let mounted = true;

  (async () => {
    try {
      console.log("📦 Fetching special offers...");
      const res = await axiosInstance.get(`/api/special-offers/active/light`);
      const data = res?.data ?? [];

      if (!mounted) return;

      console.log("✅ Raw Offers Data:", data);

      const normalized = data
        .filter((offer: any) => offer && offer.active)
        .map((offer: any) => ({
          id: offer.id,
          offerName: `${offer.productName ?? "Special Offer"} — ${offer.variantName ?? ""}`,
          offerProductName: offer.productName ?? "Offer Product",
          minCartValue: Number(offer.minCartValue ?? 0),
          actualPrice: Number(offer.actualPrice ?? 0),
          offerPrice: Number(offer.offerPrice ?? 0),
          offerImage: getProductImageUrl(offer.imageUrl),
          active: offer.active,
        }));

      console.log("🎁 Normalized Offers:", normalized);

      setOffers(normalized);
    } catch (err) {
      console.error("❌ Failed to fetch offers:", err);
    }
  })();

  return () => {
    mounted = false;
  };
}, []);

  const handleApplyOfferById = (offerId: number | string) => {
    const sel = offers.find((o) => o.id === Number(offerId));
    if (!sel) return;
    if (subtotal >= sel.minCartValue) {
      const cartOfferItem: CartItem = {
        id: `offer-${sel.id}`,
        name: sel.offerProductName,
        price: sel.offerPrice,
        quantity: 1,
        image: sel.offerImage ? getViewUrl(sel.offerImage) : undefined,
        category: "Offer",
      };
      setSelectedOffer(sel);
      setOfferItem(cartOfferItem);
      Swal.fire({
        icon: "success",
        title: "Offer Applied!",
        text: `You got ${sel.offerProductName} for ₹${sel.offerPrice}.`,
        confirmButtonColor: "#0f766e",
      });
    } else {
      Swal.fire({
        icon: "warning",
        title: "Cart Value Too Low",
        text: `Add items worth ₹${sel.minCartValue - subtotal} more to avail this offer.`,
        confirmButtonColor: "#2563eb",
      });
    }
  };

  const handleRemoveOffer = () => {
    setSelectedOffer(null);
    setOfferItem(null);
    Swal.fire({ icon: "info", title: "Offer Removed", confirmButtonColor: "#2563eb" });
  };

  // LOCATION helpers
  const saveLocation = (loc: any) => {
    setFormData((prev) => ({ ...prev, location: loc, address: prev.address || loc.label }));
    setShowLocationModal(false);
    setShowMapModal(false);
  };

  const handleUseCurrentLocation = async () => {
    if (!navigator.geolocation) {
      Swal.fire({ icon: "error", title: "Geolocation not supported" });
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const distance = haversineDistance(BASE_LOCATION.lat, BASE_LOCATION.lng, latitude, longitude);
        if (distance > 10) {
          setGeoLoading(false);
          setShowSweetMessage(true);
          setTimeout(() => setShowSweetMessage(false), 5000);
          return;
        }
        try {
          const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const data = await resp.json();
          const name = data?.address?.suburb || data?.address?.village || data?.address?.city || data?.display_name || "Your Location";
          saveLocation({ label: name, coords: { lat: latitude, lng: longitude } });
        } catch (e) {
          Swal.fire({ icon: "error", title: "Unable to fetch address" });
        } finally {
          setGeoLoading(false);
        }
      },
      () => setGeoLoading(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleMapClick = (e: any) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setMarker({ lat, lng });
  };

  const handleConfirmMapSelection = async () => {
    const distance = haversineDistance(BASE_LOCATION.lat, BASE_LOCATION.lng, marker.lat, marker.lng);
    if (distance > 10) {
      setShowSweetMessage(true);
      setTimeout(() => setShowSweetMessage(false), 5000);
      return;
    }
    try {
      const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${marker.lat}&lon=${marker.lng}&format=json`);
      const data = await resp.json();
      const name = data?.address?.suburb || data?.address?.village || data?.address?.city || data?.display_name || "Selected Location";
      saveLocation({ label: name, coords: { lat: marker.lat, lng: marker.lng } });
    } catch (e) {
      Swal.fire({ icon: "error", title: "Unable to fetch address" });
    }
  };

  // PAYMENT & ORDER
  const offerTotal = offerItem ? offerItem.price * offerItem.quantity : 0;
  const finalTotal = total + offerTotal;

  const handleSubmit = async () => {
  if (!formData.name || !formData.email || !formData.phone || !formData.address) {
    Swal.fire({
      icon: "warning",
      title: "Incomplete Details",
      text: "Please fill all required delivery details.",
      confirmButtonColor: "#2563eb",
    });
    return;
  }

  const uid = getUserId();
  if (!uid) {
    Swal.fire({
      icon: "error",
      title: "User Not Logged In",
      text: "Please log in to place an order.",
      confirmButtonColor: "#2563eb",
    });
    return;
  }

  try {
    const amount = finalTotal;

    // ✅ Step 1: Check stock before proceeding to payment
    for (const item of cart) {
  try {
    console.log(`🕵️‍♂️ Checking stock for: ${item.name} (Variant ID: ${item.id}, Qty: ${item.quantity})`);

    const response = await axiosInstance.get(`/api/products/variant/${item.id}/stock`, {
      params: { quantity: item.quantity },
    });

    console.log(`📦 Stock response for ${item.name}:`, response.data);

    if (!response.data) {
      console.warn(`❌ Out of stock: ${item.name}`);
      Swal.fire({
        icon: "error",
        title: `${item.name || item.name} is out of stock`,
        confirmButtonColor: "#ef4444",
      });
      return; // Stop checkout if any item is unavailable
    } else {
      console.log(`✅ In stock: ${item.name}`);
    }

  } catch (err) {
    console.error(`⚠️ Error checking stock for ${item.name}:`, err);
    Swal.fire({
      icon: "error",
      title: "Error Checking Stock",
      text: `Could not verify stock for ${item.name}`,
      confirmButtonColor: "#ef4444",
    });
    return;
  }
}

    // ✅ Step 2: Create Razorpay order on backend
    const razorpayOrder = await axiosInstance.post(`/api/orders/razorpay-order?amount=${amount}`);
    const order = razorpayOrder.data;

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_RDVjVVK8kGrJzO",
      amount: order.amount,
      currency: order.currency,
      name: "Orgo Basket",
      description: "Order Payment",
      order_id: order.id,

      handler: async function (response: any) {
        // ✅ Step 3: Prepare final items
        const itemsToSend = [...cart.map((c: any) => ({ ...c }))];

        if (offerItem) {
          itemsToSend.push({
            id: offerItem.id,
            name: offerItem.name,
            price: offerItem.price,
            quantity: offerItem.quantity,
            category: offerItem.category,
            image: offerItem.image,
          });
        }

        // ✅ Step 4: Clean offer IDs
        const cleanedItems = itemsToSend.map((item) => {
          if (item.id && typeof item.id === "string" && item.id.startsWith("offer-")) {
            return { ...item, id: Number(item.id.replace("offer-", "")) };
          }
          return item;
        });

        // ✅ Step 5: Build final payload
        const finalOrder = {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          zipCode: formData.zipCode,
          location: formData.location,
          items: cleanedItems, // ✅ use cleaned items
          total: amount,
          paymentId: response.razorpay_payment_id,
          orderIdRazorpay: response.razorpay_order_id,
          paymentStatus: "PAID",
          orderStatus: "PENDING",
          paymentMethod: "Razorpay",
          amountPaid: finalTotal,
          userId: uid,
          appliedOffer: selectedOffer
            ? {
                offerId: Number(String(selectedOffer.id).replace("offer-", "")), // ✅ ensure numeric
                offerName: selectedOffer.offerName || `Special Offer #${selectedOffer.id}`, // `productName` is not a property of `Offer`
                offerProductName: selectedOffer.offerProductName || "",
                offerPrice: selectedOffer.offerPrice || 0,
              }
            : null,
        };

        console.log("🧾 Final Order Payload:", JSON.stringify(finalOrder, null, 2));

        // ✅ Step 6: Send to backend
        await axiosInstance.post("/api/orders/create", finalOrder);

        // ✅ Step 7: Reduce stock after successful payment
        for (const item of cart) {
  try {
    console.log(`📦 Attempting to reduce stock for:`, {
      productId: item.id,
      name: item.name,
      quantity: item.quantity,
    });

    const response = await axiosInstance.post(
      `/api/products/variant/${item.id}/reduce-stock`,
      null,
      {
        params: { quantity: item.quantity },
      }
    );

    console.log(`✅ Stock reduced successfully for ${item.name}`, response.data);
  } catch (err) {
    console.error(`❌ Failed to reduce stock for ${item.name}`, err);

    // Optional: Add user-friendly alert
    Swal.fire({
      icon: "error",
      title: `Failed to update stock for ${item.name}`,
      text: "Please check your network or try again later.",
      confirmButtonColor: "#ef4444",
    });
  }
}

        // ✅ Step 8: Clear UI and cart
        Swal.fire({
          icon: "success",
          title: "Payment Successful",
          text: "Your order has been placed successfully!",
          confirmButtonColor: "#0f766e",
        });

        setFormData({
          name: "",
          email: "",
          phone: "",
          address: "",
          city: "",
          zipCode: "",
          location: { label: "", coords: { lat: null, lng: null } },
        });
        clearCart();
        setSelectedOffer(null);
        setOfferItem(null);
        navigate("/");
      },

      prefill: {
        name: formData.name,
        email: formData.email,
        contact: formData.phone,
      },

      theme: { color: "#0f766e" },
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();

    rzp.on("payment.failed", function (response: any) {
      Swal.fire({
        icon: "error",
        title: "Payment Failed",
        text: response.error?.description ?? "Payment failed",
        confirmButtonColor: "#ef4444",
      });
    });
  } catch (error) {
    console.error("Payment Error:", error);
    Swal.fire({
      icon: "error",
      title: "Something Went Wrong",
      text: "Unable to process payment at the moment.",
      confirmButtonColor: "#ef4444",
    });
  }
};
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  if ((cart.length === 0 || cart.length === undefined) && !offerItem) {
    return (
      <div className="relative min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <button onClick={() => navigate("/")} className="absolute top-6 left-6 inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold transition-colors">
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-sm sm:text-base">Back</span>
        </button>
        <Card className="text-center p-8 sm:p-12 max-w-md w-full shadow-md bg-white rounded-xl">
          <ShoppingCart className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 text-slate-300" />
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">Your cart is empty</h2>
          <p className="text-sm sm:text-base text-slate-600">Start shopping to add items to your cart</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-6 sm:py-8 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 sm:gap-8 h-[calc(100vh-60px)]">
        <div className="flex-1 overflow-y-auto pr-2 hide-scrollbar">
          <div className="mb-6 sm:mb-8 sticky top-0 bg-gradient-to-br from-slate-50 to-slate-100 z-10 pb-2">
            <button onClick={() => navigate("/")} className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mb-3 sm:mb-4 transition-colors">
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-sm sm:text-base">Back</span>
            </button>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-1 sm:mb-2">Shopping & Checkout</h1>
            <p className="text-sm sm:text-base text-slate-600">{totalItems + (offerItem ? offerItem.quantity : 0)} items in your cart</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 mb-8">
            <h2 className="flex items-center gap-2 text-lg sm:text-2xl font-bold text-slate-900 mb-3 sm:mb-4 bg-white z-10 pb-2 border-b border-slate-200">
              <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
              <span>Your Items</span>
            </h2>

            <div className="space-y-3 sm:space-y-4 pb-6">
              {cart.map((item: any) => (
                <CartItemCard key={item.id} item={item} onDecrease={decreaseQuantity} onIncrease={increaseQuantity} onRemove={removeFromCart} />
              ))}

              {offerItem && (
                <Card key={offerItem.id} className="p-4 sm:p-6 hover:shadow-lg transition-shadow border-dashed border-2 border-green-100">
                  <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                    <div className="flex-shrink-0">
                      <img src={getViewUrl(offerItem.image || offerItem.imageUrl)} alt={offerItem.name || offerItem.productName} className="w-full sm:w-24 h-40 sm:h-24 object-cover rounded-lg bg-slate-200" />
                    </div>
                    <div className="flex-grow flex flex-col justify-between">
                      <div className="flex justify-between items-start mb-2 sm:mb-3">
                        <div>
                          <h3 className="text-base sm:text-lg font-semibold text-slate-900">{offerItem.name || offerItem.productName}</h3>
                          <p className="text-xs sm:text-sm text-green-600">Offer item</p>
                        </div>
                        <button onClick={handleRemoveOffer} className="text-slate-400 hover:text-red-600 transition-colors ml-2 flex-shrink-0" aria-label="Remove offer item">
                          <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                      </div>

                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mt-3 sm:mt-4">
                        <p className="text-lg sm:text-xl font-bold text-slate-900">₹{offerItem.price.toLocaleString()}</p>

                        <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1">
                          <span className="w-8 text-center font-semibold text-slate-900 text-sm">{offerItem.quantity}</span>
                        </div>

                        <p className="text-base sm:text-lg font-semibold text-slate-900 sm:min-w-24 sm:text-right">₹{(offerItem.price * offerItem.quantity).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                </Card>
              )}
            </div>
          </div> {/* End of Your Items section */}

          {/* Delivery & Addresses */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            <Card className="p-6 sm:p-8 bg-white shadow-md rounded-2xl">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2"><MapPin className="w-5 h-5 text-blue-600" /> <span>Delivery Details</span></h2>

              <form className="space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-1"><User className="w-4 h-4 text-blue-500" /> Full Name *</label>
                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="John Doe" required className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-1"><Mail className="w-4 h-4 text-blue-500" /> Email *</label>
                    <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="john@example.com" required className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-1"><Phone className="w-4 h-4 text-blue-500" /> Phone *</label>
                    <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="+91 98765 43210" required className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                  </div>

                  <Card className="p-4 mb-6 shadow-sm">
                    <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
                      <MapPin size={18} /> Delivery Address
                    </h2>

                    {addresses.length > 0 ? (
                      <select
                        value={selectedAddress}
                        onChange={(e) => setSelectedAddress(e.target.value)}
                        className="w-full p-3 border rounded-lg text-gray-700 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
                      >
                        <option value="">Select Delivery Address</option>
                        {addresses.map((addr: any, index: number) => (
                          <option key={index} value={addr.id}>
                            {addr.fullName}, {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-gray-500 italic">No saved addresses found for this user.</p>
                    )}

                    <div className="mt-4 flex justify-end">
                      <Button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white">
                        <Plus size={16} /> Add New Address
                      </Button>
                    </div>

                    {showAddModal && (
                      <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md relative">
                          <button onClick={() => setShowAddModal(false)} className="absolute top-3 right-3 text-gray-500 hover:text-black">
                            <X size={20} />
                          </button>

                          <h3 className="text-lg font-semibold mb-4">Add New Address</h3>

                          <div className="space-y-3">
                            <input type="text" placeholder="Full Name" value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} className="w-full border rounded-lg p-2 focus:ring-green-500 focus:border-green-500" />
                            <input type="text" placeholder="Street" value={newAddress.street} onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })} className="w-full border rounded-lg p-2" />
                            <input type="text" placeholder="City" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} className="w-full border rounded-lg p-2" />
                            <input type="text" placeholder="State" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} className="w-full border rounded-lg p-2" />
                            <input type="text" placeholder="Pincode" value={newAddress.pincode} onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })} className="w-full border rounded-lg p-2" />
                          </div>

                          <div className="flex justify-end gap-3 mt-5">
                            <Button onClick={() => setShowAddModal(false)} variant="outline" className="border-gray-300">Cancel</Button>
                            <Button onClick={handleAddAddress} disabled={loading} className="bg-green-600 hover:bg-green-700 text-white">{loading ? "Saving..." : "Save Address"}</Button>
                          </div>
                        </motion.div>
                      </div>
                    )}
                  </Card>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1">City</label>
                    <input type="text" name="city" value={formData.city} onChange={handleInputChange} placeholder="Pune" className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-sm font-semibold text-slate-700 mb-1 flex items-center gap-2"><MapPin className="w-4 h-4 text-blue-500" /> Address *</label>
                    <textarea name="address" value={formData.address} onChange={handleInputChange} placeholder="123 Main Street, Apartment 4B" rows={3} required className="w-full border border-slate-300 rounded-lg px-4 py-2 resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1">Zip Code</label>
                    <input type="text" name="zipCode" value={formData.zipCode} onChange={handleInputChange} placeholder="411001" className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-sm font-semibold text-slate-700 mb-1 flex items-center gap-2"><MapPin className="w-4 h-4 text-blue-500" /> Delivery Location</label>

                    {formData.location?.label ? (
                      <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 mb-2">
                        <p className="text-sm font-medium text-gray-800">{formData.location.label}</p>
                        <p className="text-xs text-gray-500">Lat: {formData.location.coords.lat !== null ? formData.location.coords.lat.toFixed(4) : "—"} | Lng: {formData.location.coords.lng !== null ? formData.location.coords.lng.toFixed(4) : "—"}</p>
                        <button onClick={() => setShowLocationModal(true)} className="mt-2 text-xs text-blue-600 underline hover:text-blue-800">Change Location</button>
                      </div>
                    ) : (
                      <button onClick={() => setShowLocationModal(true)} type="button" className="w-full py-2.5 rounded-lg bg-blue-100 text-blue-700 border border-blue-200 hover:bg-blue-200 transition">📍 Select Location</button>
                    )}
                  </div>

                  {showLocationModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center">
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
                      <div className="relative bg-white rounded-xl shadow-xl p-6 z-10 w-full max-w-md">
                        <h3 className="text-lg font-semibold flex items-center gap-2 mb-4"><MapPin className="text-accent" /> Choose your delivery location</h3>
                        <button onClick={handleUseCurrentLocation} disabled={geoLoading} className="w-full py-2.5 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium shadow hover:opacity-90 transition mb-3">{geoLoading ? "Fetching location..." : "📍 Use Current Location"}</button>
                        <button onClick={() => { setShowLocationModal(false); setShowMapModal(true); }} className="w-full py-2.5 rounded-full bg-gray-100 text-gray-800 font-medium border border-gray-200 hover:bg-gray-200 transition">🗺 Select on Map</button>
                        <button onClick={() => setShowLocationModal(false)} className="mt-4 text-sm text-gray-500 underline w-full">Cancel</button>
                      </div>
                    </div>
                  )}

                  {showMapModal && isLoaded && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowMapModal(false)} />
                      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-3xl h-[70vh] z-10 overflow-hidden">
                        <div className="flex items-center justify-between p-3 border-b">
                          <h3 className="text-lg font-semibold flex items-center gap-2"><MapPin size={20} /> Select on Map</h3>
                          <button onClick={() => setShowMapModal(false)} className="p-1.5 rounded-full hover:bg-gray-100 transition"><X size={18} /></button>
                        </div>
                        <GoogleMap mapContainerStyle={{ width: "100%", height: "100%" }} center={marker} zoom={13} onClick={handleMapClick}>
                          <Marker position={marker} draggable onDragEnd={(e: google.maps.MapMouseEvent) => {
                            const newLat = e.latLng?.lat();
                            const newLng = e.latLng?.lng();
                            if (newLat !== undefined && newLng !== undefined) setMarker({ lat: newLat, lng: newLng });
                          }} />
                        </GoogleMap>
                        <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                          <button onClick={handleConfirmMapSelection} className="px-6 py-2 bg-accent text-white rounded-full hover:opacity-90 shadow-lg transition">✅ Confirm Selected Location</button>
                        </div>
                      </div>
                    </div>
                  )}

                  {showSweetMessage && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                      <div className="absolute inset-0 bg-black/40" />
                      <div className="relative bg-white rounded-xl shadow-xl p-6 max-w-sm text-center z-10">
                        <h2 className="text-lg font-semibold mb-2">We’re not available in your area 😔</h2>
                        <p className="text-sm text-gray-600">But don’t worry — we’re working hard to reach your neighborhood soon!</p>
                        <button onClick={() => setShowSweetMessage(false)} className="mt-4 px-4 py-2 bg-accent text-white rounded-full hover:opacity-90 transition">Got it</button>
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </Card>

            <Card className="p-4 sm:p-6 bg-white flex flex-col justify-between shadow-md rounded-2xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-4 sm:mb-6">Order Summary</h2>

                <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                  <div className="flex justify-between text-sm sm:text-base text-slate-600"><span>Subtotal</span><span className="font-semibold text-slate-900">₹{subtotal.toLocaleString()}</span></div>
                  <div className="flex justify-between text-sm sm:text-base text-green-600"><span>Shipping</span><span className="font-semibold">Free</span></div>
                  <div className="flex justify-between text-sm sm:text-base text-blue-600"><span>Reward Coins</span><span className="font-semibold">{coins} 🪙</span></div>

                  {selectedOffer && offerItem && (
                    <div className="flex justify-between text-sm sm:text-base text-green-700"><span>Offer: {selectedOffer.offerName}</span><span className="font-semibold">₹{offerItem.price.toLocaleString()}</span></div>
                  )}

                  <div className="border-t border-slate-200 pt-3 sm:pt-4 flex justify-between"><span className="text-base sm:text-lg font-bold text-slate-900">Total</span><span className="text-xl sm:text-2xl font-bold text-slate-900">₹{finalTotal.toLocaleString()}</span></div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm sm:text-base font-semibold text-slate-700 mb-2">🎉 Apply Special Offer</label>

                  {offers.length > 0 ? (
                    <select value={selectedOffer?.id || ""} onChange={(e) => { const v = e.target.value; if (!v) { handleRemoveOffer(); return; } handleApplyOfferById(Number(v)); }} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm sm:text-base focus:ring-2 focus:ring-blue-500 focus:outline-none">
                      <option value="">-- Select Offer --</option>
                      {offers.map((o) => (
                        <option key={o.id} value={o.id}>{o.offerName} — Buy above ₹{o.minCartValue} & get {o.offerProductName} for ₹{o.offerPrice}</option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-slate-500 text-sm">No active offers available</p>
                  )}

                  {selectedOffer && offerItem && (
                    <div className="mt-3 text-sm bg-green-50 border border-green-200 p-2 rounded-lg text-green-700 flex items-center justify-between">
                      <div>🎁 Offer Applied: <strong>{selectedOffer.offerName}</strong><br/>Get <strong>{selectedOffer.offerProductName}</strong> for ₹{selectedOffer.offerPrice}</div>
                      <button onClick={handleRemoveOffer} className="ml-4 px-3 py-1 rounded bg-red-50 text-red-600 text-xs hover:bg-red-100 transition">Remove</button>
                    </div>
                  )}
                </div>

                <div className="space-y-2 sm:space-y-3">
                  <Button onClick={() => { if (!formData.name || !formData.email || !formData.phone || !formData.address) { Swal.fire({ icon: "warning", title: "Incomplete Details", text: "Please fill in all required delivery details before proceeding to payment.", confirmButtonColor: "#2563eb" }); return; } handleSubmit(); }} className="w-full bg-blue-600 hover:bg-blue-800 text-white font-semibold py-2 sm:py-3 rounded-lg transition-colors text-sm sm:text-base">Proceed to Payment</Button>

                  <Button onClick={() => { clearCart(); setOfferItem(null); setSelectedOffer(null); }} variant="outline" className="w-full border-slate-300 text-slate-700 hover:bg-red-500 font-semibold py-2 sm:py-3 rounded-lg transition-colors bg-transparent text-sm sm:text-base">Clear Cart</Button>

                  {discount > 0 && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg"><p className="text-xs sm:text-sm text-green-700">✓ You saved ₹{discount.toLocaleString()} with our discount!</p></div>
                  )}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
