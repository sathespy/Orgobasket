"use client";

import React, { useEffect, useMemo, useReducer } from "react";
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
import { getUserCart, updateCartItem, removeCartItem, clearCart as clearCartAPI } from "@/api/addToCartAPI";
import axios from "axios";

// ✅ START: Reducer for State Management

type State = {
  formData: CustomerDetails;
  modals: {
    showLocation: boolean;
    showMap: boolean;
    showAddAddress: boolean;
    showSweetMessage: boolean;
  };
  loading: {
    geo: boolean;
    addAddress: boolean;
  };
  marker: { lat: number; lng: number };
  newAddress: {
    fullName: string;
    street: string;
    city: string;
    state: string;
    pincode: string;
  };
  userId: number | null;
  addresses: any[];
  selectedAddressId: string;
  cart: any[];
  offers: Offer[];
  selectedOffer: Offer | null;
  walletBalance: number;
  appliedOfferItem: CartItem | null;
};

type Action =
  | { type: 'SET_USER'; payload: { userId: number | null; name: string; email: string; phone: string } }
  | { type: 'UPDATE_FORM_DATA'; payload: Partial<CustomerDetails> }
  | { type: 'SET_MODAL_VISIBILITY'; payload: { modal: keyof State['modals']; visible: boolean } }
  | { type: 'SET_LOADING'; payload: { type: keyof State['loading']; isLoading: boolean } }
  | { type: 'SET_MARKER'; payload: { lat: number; lng: number } }
  | { type: 'SET_NEW_ADDRESS'; payload: Partial<State['newAddress']> }
  | { type: 'RESET_NEW_ADDRESS' }
  | { type: 'SET_ADDRESSES'; payload: any[] }
  | { type: 'SET_SELECTED_ADDRESS'; payload: string }
  | { type: 'SET_CART'; payload: any[] }
  | { type: 'SET_OFFERS'; payload: Offer[] }
  | { type: 'APPLY_OFFER'; payload: { offer: Offer; item: CartItem } }
  | { type: 'SET_WALLET_BALANCE'; payload: number }
  | { type: 'REMOVE_OFFER' }
  | { type: 'RESET_CHECKOUT_STATE' };

const initialState: State = {
  formData: {
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    zipCode: "",
    location: { label: "", coords: { lat: null, lng: null } },
  },
  modals: {
    showLocation: false,
    showMap: false,
    showAddAddress: false,
    showSweetMessage: false,
  },
  loading: {
    geo: false,
    addAddress: false,
  },
  marker: { lat: 18.968322, lng: 73.131884 }, // BASE_LOCATION
  newAddress: { fullName: "", street: "", city: "", state: "", pincode: "" },
  userId: null,
  addresses: [],
  selectedAddressId: "",
  cart: [],
  offers: [],
  selectedOffer: null,
  walletBalance: 0,
  appliedOfferItem: null,
};

function cartReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, userId: action.payload.userId, formData: { ...state.formData, name: action.payload.name, email: action.payload.email, phone: action.payload.phone } };
    case 'UPDATE_FORM_DATA':
      return { ...state, formData: { ...state.formData, ...action.payload } };
    case 'SET_MODAL_VISIBILITY':
      return { ...state, modals: { ...state.modals, [action.payload.modal]: action.payload.visible } };
    case 'SET_LOADING':
      return { ...state, loading: { ...state.loading, [action.payload.type]: action.payload.isLoading } };
    case 'SET_MARKER':
      return { ...state, marker: action.payload };
    case 'SET_NEW_ADDRESS':
      return { ...state, newAddress: { ...state.newAddress, ...action.payload } };
    case 'RESET_NEW_ADDRESS':
      return { ...state, newAddress: initialState.newAddress };
    case 'SET_ADDRESSES':
      return { ...state, addresses: action.payload };
    case 'SET_SELECTED_ADDRESS':
      return { ...state, selectedAddressId: action.payload };
    case 'SET_CART':
      return { ...state, cart: action.payload };
    case 'SET_OFFERS':
      return { ...state, offers: action.payload };
    case 'APPLY_OFFER':
      return { ...state, selectedOffer: action.payload.offer, appliedOfferItem: action.payload.item };
    case 'SET_WALLET_BALANCE':
      return { ...state, walletBalance: action.payload };
    case 'REMOVE_OFFER':
      return { ...state, selectedOffer: null, appliedOfferItem: null };
    case 'RESET_CHECKOUT_STATE':
      return { ...state, formData: { ...initialState.formData, name: state.formData.name, email: state.formData.email, phone: state.formData.phone }, selectedOffer: null, appliedOfferItem: null };
    default:
      return state;
  }
}
// ✅ END: Reducer for State Management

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
  productId: number;
  variantId: number;
  productName: string;
  variantName: string;
  actualPrice: number;
  offerPrice: number;
  minCartValue: number;
  imageUrl: string;
  active: boolean;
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
  isSpecialOffer: boolean,
  offerPrice,
  productId?: number,
  variantId?: number,
  variantName?: string,
};

const BASE_LOCATION = { lat: 18.968322, lng: 73.131884 };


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
  const baseUrl = axiosInstance.defaults.baseURL;
  return `${baseUrl}/file/download/${fileName}`;
};

function CartItemCard({ item, onDecrease, onIncrease, onRemove }: any) {
  const isMaxQuantity = item.quantity >= item.stockQty; // check stock limit

  return (
    <Card className="p-4 sm:p-6 hover:shadow-lg transition-shadow">
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
        {/* Product Image */}
        <div className="flex-shrink-0">
          <img
            src={item.img || "/placeholder.png"} // fallback if no image
            alt={item.name || item.productName}
            className="w-full sm:w-24 h-40 sm:h-24 object-cover rounded-lg bg-slate-200"
          />
        </div>

        {/* Product Info & Controls */}
        <div className="flex-grow flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2 sm:mb-3">
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                {item.name || item.productName}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 capitalize">{item.category}</p>
            </div>

            {/* Remove Button */}
            <button
              onClick={() => onRemove(item.id)}
              className="text-slate-400 hover:text-red-600 transition-colors ml-2 flex-shrink-0"
              aria-label="Remove item"
            >
              <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          {/* Quantity Controls & Price */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mt-3 sm:mt-4">
            {/* Unit Price */}
            <p className="text-lg sm:text-xl font-bold text-slate-900">
              ₹{item.price.toLocaleString()}
            </p>

            {/* Quantity Control */}
            <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1">
              <button
                onClick={() => onDecrease(item.id)}
                disabled={item.quantity <= 1}
                className="p-1 hover:bg-slate-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Minus className="w-4 h-4 text-slate-600" />
              </button>

              <span className="w-8 text-center font-semibold text-slate-900 text-sm">
                {item.quantity}
              </span>

              <button
                onClick={() => onIncrease(item.id)}
                disabled={isMaxQuantity}
                className="p-1 hover:bg-slate-200 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4 text-slate-600" />
              </button>
            </div>

            {/* Total Price */}
            <p className="text-base sm:text-lg font-semibold text-slate-900 sm:min-w-24 sm:text-right">
              ₹{(item.price * item.quantity).toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}



export default function AddToCart() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const {
    formData,
    modals,
    loading,
    marker,
    newAddress,
    userId,
    addresses,
    selectedAddressId,
    cart,
    offers,
    selectedOffer,
    walletBalance,
    appliedOfferItem,
  } = state;

  const { isLoaded } = useLoadScript({ googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "" });

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) return;

      const user = JSON.parse(storedUser);
      const userId = user?.id?.userId;
      const raw = user?.id;

      if (raw) {
        dispatch({ type: 'SET_USER', payload: {
          userId,
          name: raw.name || "",
          email: raw.email || "",
          phone: raw.phone || "",
        }});
      }

      // Fetch wallet balance
      if (userId) {
  const fetchWalletBalance = async () => {
    try {
      const res = await axiosInstance.get(`/api/user/${userId}/getAll`);
      const balance = res.data.walletBalance || 0;
      dispatch({ type: 'SET_WALLET_BALANCE', payload: balance });
    } catch (err) {
      console.error("Could not fetch wallet balance", err);
    }
  };

  fetchWalletBalance();
}

    } catch (error) {
      console.error("Error parsing user data:", error);
    }
  }, []);


  const fetchAddresses = async () => {
    if (!userId) {
      return;
    }
    try {
      const res = await axiosInstance.get(`/api/user/${userId}/addresses`);
      const data = Array.isArray(res.data) ? res.data : res.data?.addresses ?? [];
      dispatch({ type: 'SET_ADDRESSES', payload: data });
    } catch (err

    ) {
      console.error("Error fetching addresses:", err);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [userId]);

  useEffect(() => {
    if (!selectedAddressId) return;
    const addr = addresses.find((a) => String(a.id) === String(selectedAddressId));
    if (addr) {
      dispatch({ type: 'UPDATE_FORM_DATA', payload: {
        name: addr.fullName ?? formData.name,
        address: `${addr.street ?? ""}${addr.street && addr.city ? ", " : ""}${addr.city ?? ""}${addr.state ? ", " + addr.state : ""}`,
        city: addr.city ?? formData.city,
        zipCode: addr.pincode ?? formData.zipCode,
        phone: addr.phone ?? formData.phone,
      }});
    }
  }, [selectedAddressId, addresses, formData.name, formData.city, formData.zipCode, formData.phone]);


  const refreshCart = async () => {
    // const uid = getUserId();
    if (!userId) return;
    try {
      const data = await getUserCart(Number(userId));
      // Ensure array shape
      const items = Array.isArray(data) ? data : [];
      dispatch({ type: 'SET_CART', payload: items });
    } catch (err) {
      console.error("Failed to load cart:", err);
    }
  };

  useEffect(() => {
    if (userId) {
      refreshCart();
    }
  }, [userId]);

  const handleDecreaseQty = async (id: number) => {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    const nextQty = Math.max(1, Number(item.quantity) - 1);
    try {
      await updateCartItem(id, nextQty);
      await refreshCart();
    } catch (e) {
      console.error("update qty failed", e);
    }
  };

  const handleIncreaseQty = async (id: number) => {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    const nextQty = Number(item.quantity) + 1;
    try {
      await updateCartItem(id, nextQty);
      await refreshCart();
    } catch (e) {
      console.error("update qty failed", e);
    }
  };

  const handleRemoveItem = async (id: number) => {
    try {
      await removeCartItem(id);
      await refreshCart();
    } catch (e) {
      console.error("remove item failed", e);
    }
  };

  // TOTALS (from backend cart)
  const subtotal = useMemo(() => cart.reduce((s: number, i: any) => s + Number(i.unitPrice || 0) * Number(i.quantity || 0), 0), [cart]);
  const discount = subtotal > 5000 ? Math.round(subtotal * 0.1) : 0;
  const coins = Math.floor(subtotal / 100);
  const total = subtotal - discount;

useEffect(() => {
  const fetchOffers = async () => {
    try {
      console.log("📡 Fetching active special offers...");
      const res = await axios.get(
          "http://localhost:50013/backend/api/special-offers/active/light"
        );
      console.log("📦 Raw response from backend:", res);
      console.log("✅ Total offers fetched:", Array.isArray(res.data) ? res.data.length : 0);

      if (Array.isArray(res.data)) {
        const formattedOffers = res.data.map((offer, index) => {
          console.log(`🔹 Offer [${index + 1}] Raw:`, offer);

          const formatted = {
            id: offer.id ?? null,
            productId: offer.productId ?? null,
            variantId: offer.variantId ?? null,
            productName: offer.productName ?? "",
            variantName: offer.variantName ?? "",
            actualPrice: offer.actualPrice ?? 0,
            offerPrice: offer.offerPrice ?? 0,
            minCartValue: offer.minCartValue ?? 0,
            imageUrl: offer.imageUrl ?? null,
            active: offer.active ?? true,
          };

          console.log(`🧩 Offer [${index + 1}] Formatted:`, formatted);
          return formatted;
        });

        console.log("🚀 Offers dispatched to context/store:", formattedOffers);
        dispatch({ type: "SET_OFFERS", payload: formattedOffers });
      } else {
        console.error("❌ Unexpected API format:", res.data);
      }
    } catch (error) {
      console.error("❌ Error fetching offers:", error);
    }
  };

  fetchOffers();
}, []);


const handleApplyOfferById = (offerId: number | string) => {
  const selected = offers.find((o) => Number(o.id) === Number(offerId));

  if (!selected) {
    console.error("❌ Offer not found for ID:", offerId);
    return;
  }

  console.log("✅ Offer found:", selected);

  // safely extract names
  const productName = selected.productName ?? "Unknown Product";
  const variantName = selected.variantName ?? "";
  const fullName = variantName ? `${productName} (${variantName})` : productName;

  if (subtotal >= selected.minCartValue) {
    const cartOfferItem: CartItem = {
      id: `offer-${selected.id}`,
      productId: selected.productId, // ✅ Use direct value
      variantId: selected.variantId, // ✅ Use direct value
      productName: selected.productName,
      variantName: selected.variantName,
      name: fullName,
      price: selected.offerPrice,
      offerPrice: selected.offerPrice,
      quantity: 1,
      image: selected.imageUrl ? getViewUrl(selected.imageUrl) : undefined,
      imageUrl: selected.imageUrl ? getViewUrl(selected.imageUrl) : undefined,
      category: "Special Offer",
      isSpecialOffer: true,
    };

    const offerToApply = {
      ...selected,
      productId: selected.productId, // ✅ Use direct value
      variantId: selected.variantId, // ✅ Use direct value
      offerName: fullName,
      offerProductName: productName,
    };

    dispatch({ type: 'APPLY_OFFER', payload: { offer: offerToApply, item: cartOfferItem } });

    console.log("✅ Offer Applied:", {
      offerId: selected.id,
      offerName: fullName,
      offerProductName: productName,
      offerPrice: selected.offerPrice,
    });

    Swal.fire({
      icon: "success",
      title: "Offer Applied!",
      text: `You got ${fullName} for ₹${selected.offerPrice}.`,
      confirmButtonColor: "#0f766e",
    });
  } else {
    Swal.fire({
      icon: "warning",
      title: "Cart Value Too Low",
      text: `Add items worth ₹${selected.minCartValue - subtotal} more to avail this offer.`,
      confirmButtonColor: "#2563eb",
    });
  }
};

  const handleRemoveOffer = () => {
    dispatch({ type: 'REMOVE_OFFER' });
    Swal.fire({ icon: "info", title: "Offer Removed", confirmButtonColor: "#2563eb" });
  };

  // LOCATION helpers
  const saveLocation = (loc: any) => {
    dispatch({ type: 'UPDATE_FORM_DATA', payload: { location: loc, address: formData.address || loc.label } });
    dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showLocation', visible: false } });
    dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showMap', visible: false } });
  };

  const handleUseCurrentLocation = async () => {
    if (!navigator.geolocation) {
      Swal.fire({ icon: "error", title: "Geolocation not supported" });
      return;
    }
    dispatch({ type: 'SET_LOADING', payload: { type: 'geo', isLoading: true } });
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const distance = haversineDistance(BASE_LOCATION.lat, BASE_LOCATION.lng, latitude, longitude);
        if (distance > 10) {
          dispatch({ type: 'SET_LOADING', payload: { type: 'geo', isLoading: false } });
          dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showSweetMessage', visible: true } });
          setTimeout(() => dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showSweetMessage', visible: false } }), 5000);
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
          dispatch({ type: 'SET_LOADING', payload: { type: 'geo', isLoading: false } });
        }
      },
      () => dispatch({ type: 'SET_LOADING', payload: { type: 'geo', isLoading: false } }),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleMapClick = (e: any) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    dispatch({ type: 'SET_MARKER', payload: { lat, lng } });
  };

  const handleConfirmMapSelection = async () => {
    const distance = haversineDistance(BASE_LOCATION.lat, BASE_LOCATION.lng, marker.lat, marker.lng);
    if (distance > 10) {
      dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showSweetMessage', visible: true } });
      setTimeout(() => dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showSweetMessage', visible: false } }), 5000);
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
  const offerTotal = appliedOfferItem ? appliedOfferItem.price * appliedOfferItem.quantity : 0;
  const finalTotal = total + offerTotal;

const handleRazorpayPayment = async () => {
  if (!formData.name || !formData.email || !formData.phone || !formData.address) {
    Swal.fire({
      icon: "warning",
      title: "Incomplete Details",
      text: "Please fill all required delivery details.",
      confirmButtonColor: "#2563eb",
    });
    return;
  }
  if (!userId) {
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
        const itemsToSend: any[] = cart.map((c: any) => ({
          id: c.productId, // ✅ match backend DTO
          name: c.productName,
          price: Number(c.unitPrice || 0),
          quantity: Number(c.quantity || 0),
          variantId: c.variant?.id,
        }));
        if (appliedOfferItem) {
          itemsToSend.push({
            id: appliedOfferItem.productId, // ✅ Use productId for the item ID
            name: appliedOfferItem.name,
            price: appliedOfferItem.price,
            quantity: appliedOfferItem.quantity,
            variantId: appliedOfferItem.variantId, // ✅ Pass variantId
          });
        }


const fixedOffer =
  selectedOffer && Object.keys(selectedOffer).length > 0
    ? {
        id: selectedOffer.id, // Offer ID (27)
        productId: selectedOffer.productId, // ✅ now defined
        offerName: `${selectedOffer.productName} — ${selectedOffer.variantName}`,
        variantId: selectedOffer.variantId,
        offerProductName: selectedOffer.productName,
        offerImage: selectedOffer.imageUrl || null,
        offerPrice: selectedOffer.offerPrice,
        minCartValue: selectedOffer.minCartValue,
      }
    : null;

        const finalOrder = {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          zipCode: formData.zipCode,
          location: formData.location,
          items: itemsToSend,
          total: amount,
          orderStatus: "PENDING",
          paymentId: response.razorpay_payment_id,
          orderIdRazorpay: response.razorpay_order_id,
          paymentStatus: "PAID",
          paymentMethod: "Razorpay",
          amountPaid: finalTotal,
          userId: userId,
          appliedOffer: fixedOffer, // ✅ fixed structure
        };
console.log("🟢 selectedOffer", selectedOffer);
console.log("🟢 appliedOfferItem", appliedOfferItem);
console.log("🟢 fixedOffer", fixedOffer);
        console.log("✅ ORDER SAVE DATA ", finalOrder);

        const res = await axiosInstance.post("/api/orders/create", finalOrder);

        Swal.fire({
          icon: "success",
          title: "Order Successful",
          html: `
            <p>${res.data.message}</p>
            <p><strong>Order ID:</strong> ${res.data.orderId}</p>
            <p><strong>OrgoCoins Earned:</strong> ${res.data.orgoCoin}</p>
          `,
          confirmButtonColor: "#0f766e",
        });

        dispatch({ type: 'RESET_CHECKOUT_STATE' });
        try {
          await clearCartAPI(Number(userId));
        } catch {}
        await refreshCart();
        navigate("/");
      },
      prefill: { name: formData.name, email: formData.email, contact: formData.phone },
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

const handleWalletPayment = async () => {
  if (walletBalance < finalTotal) {
    Swal.fire({
      icon: "error",
      title: "Insufficient Wallet Balance",
      text: `You need ₹${finalTotal.toFixed(2)} but your wallet only has ₹${walletBalance.toFixed(2)}.`,
      confirmButtonColor: "#ef4444",
    });
    return;
  }

  const itemsToSend: any[] = cart.map((c: any) => ({
    id: c.productId,
    name: c.productName,
    price: Number(c.unitPrice || 0),
    quantity: Number(c.quantity || 0),
    variantId: c.variant?.id,
  }));

  if (appliedOfferItem) {
    itemsToSend.push({
      id: appliedOfferItem.productId,
      name: appliedOfferItem.name,
      price: appliedOfferItem.price,
      quantity: appliedOfferItem.quantity,
      variantId: appliedOfferItem.variantId,
    });
  }

  const finalOrder = {
    name: formData.name,
    email: formData.email,
    phone: formData.phone,
    address: formData.address,
    city: formData.city,
    zipCode: formData.zipCode,
    items: itemsToSend,
    amountPaid: finalTotal,
    userId: userId,
  };

  try {
    const res = await axiosInstance.post(`http://localhost:50013/backend/api/user/${userId}/wallet/pay`, finalOrder);

    if (res.data.success) {
      Swal.fire({
        icon: "success",
        title: "Payment Successful!",
        text: `Order placed successfully. Your new wallet balance is ₹${res.data.walletBalance.toFixed(2)}.`,
        confirmButtonColor: "#0f766e",
      });
      dispatch({ type: 'RESET_CHECKOUT_STATE' });
      await clearCartAPI(Number(userId));
      await refreshCart();
      navigate("/");
    } else {
      Swal.fire({
        icon: "error",
        title: "Payment Failed",
        text: res.data.message || "Could not process wallet payment.",
        confirmButtonColor: "#ef4444",
      });
    }
  } catch (error) {
    console.error("Wallet Payment Error:", error);
    Swal.fire({
      icon: "error",
      title: "Something Went Wrong",
      text: "Unable to process wallet payment at the moment.",
      confirmButtonColor: "#ef4444",
    });
  }
};

const handleCheckout = () => {
  Swal.fire({
    title: 'Choose Payment Method',
    html: `Your wallet balance is: <b>₹${walletBalance.toFixed(2)}</b>`,
    showCancelButton: true,
    confirmButtonText: 'Pay with Wallet',
    cancelButtonText: 'Pay with Razorpay',
    confirmButtonColor: '#22c55e',
    cancelButtonColor: '#3b82f6',
  }).then((result) => {
    if (result.isConfirmed) {
      handleWalletPayment();
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      handleRazorpayPayment();
    }
  });
};

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    dispatch({ type: 'UPDATE_FORM_DATA', payload: { [name]: value } });
  };

  if (((cart.length === 0 || cart.length === undefined)) && !appliedOfferItem) {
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-6 sm:py-8 px-4 sm:px-6 ">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 sm:gap-8 h-[calc(100vh-60px)]">
        <div className="flex-1 overflow-y-auto pr-2 hide-scrollbar">
          <div className="mb-6 sm:mb-8 sticky top-0 bg-gradient-to-br from-slate-50 to-slate-100 z-10 pb-2">
            <button onClick={() => navigate("/")} className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mb-3 sm:mb-4 transition-colors">
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-sm sm:text-base">Back</span>
            </button>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-1 sm:mb-2">Shopping & Checkout</h1>
            <p className="text-sm sm:text-base text-slate-600">{cart.length} items in your cart</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 mb-8">
            <h2 className="flex items-center gap-2 text-lg sm:text-2xl font-bold text-slate-900 mb-3 sm:mb-4 bg-white z-10 pb-2 border-b border-slate-200">
              <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
              <span>Your Items</span>
            </h2>

            {cart.map((item: any) => (
              <CartItemCard
                key={item.id}
                item={{
                  id: item.id,
                  productName: `${item.productName}${item.variant?.variantName ? ` (${item.variant.variantName})` : ""}`,
                  price: Number(item.unitPrice || 0),
                  quantity: Number(item.quantity || 0),
                  stockQty: Number(item.variant?.stockQty || 0),
                  img: item.variant?.images?.[0]
                    ? getViewUrl(item.variant.images[0])
                    : "/placeholder.png",
                }}
                onDecrease={handleDecreaseQty}
                onIncrease={handleIncreaseQty}
                onRemove={handleRemoveItem}
              />
            ))}

            {/* ✅ Show special offer as a real cart item */}
            {appliedOfferItem && (
              <Card className="p-4 sm:p-6 border border-green-300 bg-green-50/60 rounded-xl hover:shadow-md mt-4">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <img
                    src={appliedOfferItem.image || "/placeholder.png"}
                    alt={appliedOfferItem.name}
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-green-800">
                      🎁 {appliedOfferItem.name}
                    </h3>
                    <p className="text-sm text-green-700">
                      ₹{appliedOfferItem.offerPrice.toLocaleString()} — Special Offer
                    </p>
                  </div>
                  <Button
                    onClick={handleRemoveOffer}
                    className="bg-red-500 hover:bg-red-600 text-white"
                  >
                    Remove Offer
                  </Button>
                </div>
              </Card>
            )}
          </div>
          {/* End of Your Items section */}

          {/* Delivery & Addresses */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
  <Card className="p-6 sm:p-8 bg-white shadow-lg rounded-2xl border border-gray-100">
    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
      <MapPin className="w-6 h-6 text-blue-600" /> Delivery Details
    </h2>

    <form className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        
        {/* Full Name */}
        <div>
          <label className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-1">
            <User className="w-5 h-5 text-blue-500" /> Full Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="John Doe"
            required
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none transition shadow-sm hover:shadow-md"
          />
        </div>

        {/* Email */}
        <div>
          <label className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-1">
            <Mail className="w-5 h-5 text-blue-500" /> Email *
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="john@example.com"
            required
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none transition shadow-sm hover:shadow-md"
          />
        </div>

        {/* Phone */}
        <div>
          <label className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-1">
            <Phone className="w-5 h-5 text-blue-500" /> Phone *
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            placeholder="+91 98765 43210"
            required
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none transition shadow-sm hover:shadow-md"
          />
        </div>

        {/* Delivery Address Card */}
        <Card className="p-5 shadow-md border border-gray-100 rounded-2xl bg-gray-50 col-span-1 sm:col-span-2">
          <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <MapPin size={20} /> Delivery Address
          </h2>

          {addresses.length > 0 ? (
            <select
              value={selectedAddressId}
              onChange={(e) => dispatch({ type: 'SET_SELECTED_ADDRESS', payload: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-xl text-gray-700 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition shadow-sm hover:shadow-md"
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
        </Card>

        {/* City */}
        <div>
          <label className="text-sm font-semibold text-slate-700 mb-1">City</label>
          <input
            type="text"
            name="city"
            value={formData.city}
            onChange={handleInputChange}
            placeholder="Pune"
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none transition shadow-sm hover:shadow-md"
          />
        </div>

        {/* Address */}
        <div className="sm:col-span-2">
          <label className="text-sm font-semibold text-slate-700 mb-1 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-500" /> Address *
          </label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            placeholder="123 Main Street, Apartment 4B"
            rows={3}
            required
            className="w-full border border-gray-300 rounded-xl px-4 py-3 resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none transition shadow-sm hover:shadow-md"
          />
        </div>

        {/* Zip Code */}
        <div>
          <label className="text-sm font-semibold text-slate-700 mb-1">Zip Code</label>
          <input
            type="text"
            name="zipCode"
            value={formData.zipCode}
            onChange={handleInputChange}
            placeholder="411001"
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none transition shadow-sm hover:shadow-md"
          />
        </div>

                  <div className="sm:col-span-2">
                    <label className="text-sm font-semibold text-slate-700 mb-1 flex items-center gap-2"><MapPin className="w-4 h-4 text-blue-500" /> Delivery Location</label>

                    {formData.location?.label ? (
                      <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 mb-2">
                        <p className="text-sm font-medium text-gray-800">{formData.location.label}</p>
                        <p className="text-xs text-gray-500">Lat: {formData.location.coords.lat !== null ? formData.location.coords.lat.toFixed(4) : "—"} | Lng: {formData.location.coords.lng !== null ? formData.location.coords.lng.toFixed(4) : "—"}</p>
                        <button onClick={() => dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showLocation', visible: true } })} className="mt-2 text-xs text-blue-600 underline hover:text-blue-800">Change Location</button>
                      </div>
                    ) : (
                      <button onClick={() => dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showLocation', visible: true } })} type="button" className="w-full py-2.5 rounded-lg bg-blue-100 text-blue-700 border border-blue-200 hover:bg-blue-200 transition">📍 Select Location</button>
                    )}
                  </div>

                  {modals.showLocation && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center">
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
                      <div className="relative bg-white rounded-xl shadow-xl p-6 z-10 w-full max-w-md">
                        <h3 className="text-lg font-semibold flex items-center gap-2 mb-4"><MapPin className="text-accent" /> Choose your delivery location</h3>
                        <button onClick={handleUseCurrentLocation} disabled={loading.geo} className="w-full py-2.5 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium shadow hover:opacity-90 transition mb-3">{loading.geo ? "Fetching location..." : "📍 Use Current Location"}</button>
                        <button onClick={() => { dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showLocation', visible: false } }); dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showMap', visible: true } }); }} className="w-full py-2.5 rounded-full bg-gray-100 text-gray-800 font-medium border border-gray-200 hover:bg-gray-200 transition">🗺 Select on Map</button>
                        <button onClick={() => dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showLocation', visible: false } })} className="mt-4 text-sm text-gray-500 underline w-full">Cancel</button>
                      </div>
                    </div>
                  )}

                  {modals.showMap && isLoaded && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showMap', visible: false } })} />
                      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-3xl h-[70vh] z-10 overflow-hidden">
                        <div className="flex items-center justify-between p-3 border-b">
                          <h3 className="text-lg font-semibold flex items-center gap-2"><MapPin size={20} /> Select on Map</h3>
                          <button onClick={() => dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showMap', visible: false } })} className="p-1.5 rounded-full hover:bg-gray-100 transition"><X size={18} /></button>
                        </div>
                        <GoogleMap mapContainerStyle={{ width: "100%", height: "100%" }} center={marker} zoom={13} onClick={handleMapClick}>
                          <Marker position={marker} draggable onDragEnd={(e: google.maps.MapMouseEvent) => {
                            const newLat = e.latLng?.lat();
                            const newLng = e.latLng?.lng();
                            if (newLat !== undefined && newLng !== undefined) dispatch({ type: 'SET_MARKER', payload: { lat: newLat, lng: newLng } });
                          }} />
                        </GoogleMap>
                        <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                          <button onClick={handleConfirmMapSelection} className="px-6 py-2 bg-accent text-white rounded-full hover:opacity-90 shadow-lg transition">✅ Confirm Selected Location</button>
                        </div>
                      </div>
                    </div>
                  )}

                  {modals.showSweetMessage && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                      <div className="absolute inset-0 bg-black/40" />
                      <div className="relative bg-white rounded-xl shadow-xl p-6 max-w-sm text-center z-10">
                        <h2 className="text-lg font-semibold mb-2">We’re not available in your area 😔</h2>
                        <p className="text-sm text-gray-600">But don’t worry — we’re working hard to reach your neighborhood soon!</p>
                        <button onClick={() => dispatch({ type: 'SET_MODAL_VISIBILITY', payload: { modal: 'showSweetMessage', visible: false } })} className="mt-4 px-4 py-2 bg-accent text-white rounded-full hover:opacity-90 transition">Got it</button>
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

                  {selectedOffer && appliedOfferItem && (
                    <div className="flex justify-between text-sm sm:text-base text-green-700"><span>Offer: {selectedOffer.productName}</span><span className="font-semibold">₹{appliedOfferItem.price.toLocaleString()}</span></div>
                  )}

                  <div className="border-t border-slate-200 pt-3 sm:pt-4 flex justify-between"><span className="text-base sm:text-lg font-bold text-slate-900">Total</span><span className="text-xl sm:text-2xl font-bold text-slate-900">₹{finalTotal.toLocaleString()}</span></div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm sm:text-base font-semibold text-slate-700 mb-2">🎉 Apply Special Offer</label>
                  {offers.length > 0 && (
                    <div className="mt-3">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        🎁 Choose an Offer
                      </label>
                      <select
                        onChange={(e) => handleApplyOfferById(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500"
                        defaultValue=""
                      >
                        <option value="" disabled>
                          Select an offer
                        </option>
                        {offers.map((offer) => (
                          <option key={offer.id} value={offer.id}>
                            {offer.productName} — ₹{offer.offerPrice}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {selectedOffer && appliedOfferItem && (
                    <div className="mt-3 text-sm bg-green-50 border border-green-200 p-2 rounded-lg text-green-700 flex items-center justify-between">
                      <div>
                        🎁 Offer Applied: <strong>{selectedOffer.productName}</strong>
                        <br />
                        Get <strong>{selectedOffer.productName}</strong> for ₹{selectedOffer.offerPrice}
                      </div>
                      <button
                        onClick={handleRemoveOffer}
                        className="ml-4 px-3 py-1 rounded bg-red-50 text-red-600 text-xs hover:bg-red-100 transition"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2 sm:space-y-3">
                  <Button onClick={() => { if (!formData.name || !formData.email || !formData.phone || !formData.address) { Swal.fire({ icon: "warning", title: "Incomplete Details", text: "Please fill in all required delivery details before proceeding to payment.", confirmButtonColor: "#2563eb" }); return; } handleCheckout(); }} className="w-full bg-blue-600 hover:bg-blue-800 text-white font-semibold py-2 sm:py-3 rounded-lg transition-colors text-sm sm:text-base">Proceed to Payment</Button>

                  <Button onClick={async () => { if (!userId) return; try { await clearCartAPI(Number(userId)); await refreshCart(); } catch (e) { console.error(e); } dispatch({ type: 'REMOVE_OFFER' }); }} variant="outline" className="w-full border-slate-300 text-slate-700 hover:bg-red-500 font-semibold py-2 sm:py-3 rounded-lg transition-colors bg-transparent text-sm sm:text-base">Clear Cart</Button>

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