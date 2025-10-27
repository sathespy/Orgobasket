import React, { useRef, useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Trash2, ChevronLeft, ChevronRight } from "lucide-react";

const AddToCart: React.FC = () => {
  const {
    cart,
    removeFromCart,
    clearCart,
    increaseQuantity,
    decreaseQuantity,
  } = useAuth();

  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // ✅ Scroll handler
  const handleScroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = direction === "left" ? -300 : 300;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  // ✅ Check scroll position
  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 1);
  };

  // ✅ Add listeners
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll);
    window.addEventListener("resize", checkScroll);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  // ✅ Recheck when cart changes
  useEffect(() => {
    requestAnimationFrame(() => checkScroll());
  }, [cart]);

  // 🧮 Derived values
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = subtotal > 500 ? Math.round(subtotal * 0.1) : 0;
  const coins = Math.floor(subtotal / 100);
  const total = subtotal - discount;

  // 🛒 Empty cart message
  if (cart.length === 0) {
    return (
      <div className="p-10 text-center text-gray-600 text-lg font-medium">
        🛒 Your cart is empty.
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-8 relative">
      {/* 🛍️ Title */}
      <h2 className="text-2xl md:text-3xl font-bold text-gray-800 text-center">
        Your Shopping Cart
      </h2>

      {/* 🛒 Scrollable Cart Section */}
      <div className="relative">
        {/* ⬅️ Left Scroll Button */}
        {canScrollLeft && (
          <button
            onClick={() => handleScroll("left")}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md rounded-full p-2 hover:bg-gray-100 transition"
          >
            <ChevronLeft className="w-5 h-5 text-gray-700" />
          </button>
        )}

        {/* Cart Items */}
        <div
          ref={scrollRef}
          className={`flex gap-6 overflow-x-auto hide-scrollbar pb-4 transition-all duration-300 ${
            cart.length <= 2 ? "justify-center" : ""
          }`}
        >
          {cart.map((item) => (
            <div
              key={item.id}
              className="min-w-[260px] md:min-w-[300px] bg-white border rounded-2xl shadow-md hover:shadow-lg transition-all flex-shrink-0"
            >
              {/* 🖼️ Image */}
              <div className="relative">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-48 object-contain rounded-t-2xl"
                />
                {item.badge && (
                  <span className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded-md">
                    {item.badge}
                  </span>
                )}
              </div>

              {/* 🧾 Details */}
              <div className="p-4 space-y-2">
                <h3 className="font-semibold text-gray-800 line-clamp-2">
                  {item.name}
                </h3>
                <p className="text-sm text-gray-500 capitalize">
                  {item.category}
                </p>

                <div className="flex items-center justify-between">
                  <p className="text-lg font-semibold text-gray-900">
                    ₹{item.price}
                  </p>
                  {item.originalPrice && (
                    <span className="text-sm text-gray-400 line-through">
                      ₹{item.originalPrice}
                    </span>
                  )}
                </div>

                {/* 🔢 Quantity Controls */}
                <div className="flex items-center justify-center gap-3 mt-2">
                  <button
                    onClick={() => decreaseQuantity(item.id)}
                    className="w-8 h-8 rounded-md border border-gray-300 hover:bg-gray-100 text-lg font-bold text-gray-700"
                  >
                    −
                  </button>
                  <span className="font-semibold text-lg">{item.quantity}</span>
                  <button
                    onClick={() => increaseQuantity(item.id)}
                    className="w-8 h-8 rounded-md border border-gray-300 hover:bg-gray-100 text-lg font-bold text-gray-700"
                  >
                    +
                  </button>
                </div>

                {/* 🗑️ Remove */}
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="flex items-center justify-center w-full mt-3 gap-1 text-red-600 hover:text-red-700 font-medium border border-red-200 py-2 rounded-lg hover:bg-red-50 transition"
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ➡️ Right Scroll Button */}
        {canScrollRight && (
          <button
            onClick={() => handleScroll("right")}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md rounded-full p-2 hover:bg-gray-100 transition"
          >
            <ChevronRight className="w-5 h-5 text-gray-700" />
          </button>
        )}
      </div>

      {/* 💰 Summary Section */}
      <div className="bg-white border rounded-2xl shadow-md p-6 max-w-2xl mx-auto">
        <h3 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2">
          Order Summary
        </h3>

        <div className="space-y-3 text-gray-700">
          <div className="flex justify-between">
            <span>Total Items:</span>
            <span>{totalItems}</span>
          </div>
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="flex justify-between text-green-600">
            <span>Discount:</span>
            <span>-₹{discount}</span>
          </div>
          <div className="flex justify-between text-blue-600">
            <span>Reward Coins:</span>
            <span>{coins} 🪙</span>
          </div>

          <hr className="my-3" />

          <div className="flex justify-between font-semibold text-lg text-gray-900">
            <span>Total:</span>
            <span>₹{total}</span>
          </div>
        </div>

        {/* 🟢 Buttons */}
        <button
          onClick={() => alert("Proceeding to payment...")}
          className="mt-6 w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition"
        >
          Proceed to Payment
        </button>

        <button
          onClick={clearCart}
          className="mt-3 w-full bg-red-500 text-white py-2 rounded-lg font-medium hover:bg-red-600 transition"
        >
          Clear Cart
        </button>
      </div>
    </div>
  );
};

export default AddToCart;
