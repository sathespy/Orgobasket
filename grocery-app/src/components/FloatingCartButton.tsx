"use client";

import React from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext"; 

export default function FloatingCartButton() {
  const navigate = useNavigate();
  const { cart } = useCart();
  const itemCount = cart?.length || 0;

  if (itemCount === 0) return null; // Hide if cart is empty

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50">
      <button
        onClick={() => navigate("/cart")}
        className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-full flex items-center gap-2 shadow-lg shadow-green-400/40 transition-transform transform active:scale-95"
      >
        <ShoppingCart size={20} />
        <span className="font-semibold">View cart • {itemCount} items</span>
      </button>
    </div>
  );
}
