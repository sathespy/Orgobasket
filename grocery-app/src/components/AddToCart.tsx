import React from "react";
import { useAuth } from "../context/AuthContext";
import { Trash2 } from "lucide-react"; // 🗑️ delete icon
import { useNavigate } from "react-router-dom";

const AddToCart: React.FC = () => {
  const {
    cart,
    removeFromCart,
    clearCart,
    increaseQuantity,
    decreaseQuantity,
  } = useAuth();

  const navigate = useNavigate();
  // 🧮 Derived values
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = subtotal > 500 ? Math.round(subtotal * 0.1) : 0; // 10% discount above ₹500
  const coins = Math.floor(subtotal / 100); // 1 coin per ₹100 spent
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
    <div className="container mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
      {/* 🛍️ Cart Items Section (80%) */}
      <div className="lg:col-span-4 space-y-4 max-h-[80vh] overflow-y-auto hide-scrollbar">
        <h2 className="text-3xl font-bold mb-4 text-gray-800">Your Shopping Cart</h2>

        {cart.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between border rounded-xl shadow-sm bg-white p-4 hover:shadow-lg transition-all"
          >
            {/* 🖼️ Product Info */}
            <div className="flex items-center gap-4">
              <img
                src={item.image}
                alt={item.name}
                className="w-20 h-20 object-cover rounded-lg"
              />
              <div>
                <h3 className="font-semibold text-lg text-gray-800">{item.name}</h3>
                <p className="text-gray-500 text-sm capitalize">{item.category}</p>
                <p className="text-gray-700 font-medium mt-1">₹{item.price}</p>
              </div>
            </div>

            {/* 🔢 Quantity Controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => decreaseQuantity(item.id)}
                className="bg-gray-200 text-gray-800 px-3 py-1 rounded-md hover:bg-gray-300 transition"
              >
                -
              </button>
              <span className="text-lg font-semibold w-6 text-center">
                {item.quantity}
              </span>
              <button
                onClick={() => increaseQuantity(item.id)}
                className="bg-gray-200 text-gray-800 px-3 py-1 rounded-md hover:bg-gray-300 transition"
              >
                +
              </button>
            </div>

            {/* 💰 Item Total + Delete */}
            <div className="flex items-center gap-3">
              <p className="font-semibold text-gray-800 text-lg">
                ₹{item.price * item.quantity}
              </p>
              <button
                onClick={() => removeFromCart(item.id)}
                className="text-red-600 hover:text-red-700"
                title="Remove item"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 💰 Summary Section (20%) */}
      <div className="lg:col-span-1 bg-white border rounded-xl shadow-md p-6 h-fit sticky top-24">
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

        {/* 🟢 Action Buttons */}
        <button
          onClick={() => navigate("/order")}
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
