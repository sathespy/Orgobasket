"use client";

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import axiosInstance from "@/Service/axiosInstance";

export default function FloatingCartButton() {
  const navigate = useNavigate();
  const [itemCount, setItemCount] = useState<number>(0);
  const [userId, setUserId] = useState<number | null>(null);

  // ✅ Extract userId from stored user object
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        const uid = parsed?.id?.userId || parsed?.userId || null;
        if (uid) setUserId(uid);
      }
    } catch (err) {
      console.error("Error parsing user from localStorage:", err);
    }
  }, []);

  // ✅ Fetch cart items
  useEffect(() => {
    if (!userId) return;

    const fetchCartItems = async () => {
      try {
        const res = await axiosInstance.get(`/api/cart/${userId}`);
        const cartItems = res.data || [];
        const totalCount = cartItems.reduce(
          (sum: number, item: any) => sum + item.quantity,
          0
        );
        setItemCount(totalCount);
      } catch (error) {
        console.error("❌ Error fetching cart:", error);
      }
    };

    fetchCartItems();
    const interval = setInterval(fetchCartItems, 10000);
    return () => clearInterval(interval);
  }, [userId]);

  // ✅ Floating button UI (bottom center)
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
      <button
        onClick={() => navigate("/cart")}
        className="bg-gradient-to-r from-green-600 to-green-700 text-white px-5 py-4 rounded-full shadow-lg flex items-center gap-2 hover:scale-110 transition-all duration-300"
      >
        <div className="relative flex items-center justify-center">
          <ShoppingCart size={24} />
          {itemCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-md">
              {itemCount}
            </span>
          )}
        </div>
        <span className="font-semibold text-sm">View Cart</span>
      </button>
    </div>
  );
}
