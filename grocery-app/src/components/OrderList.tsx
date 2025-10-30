"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { User, MapPin, Phone, Mail, CheckCircle, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext"; // ✅ Import AuthContext hook
import { useNavigate } from "react-router-dom";

interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
}

const OrderList: React.FC = () => {
  const { cart, clearCart } = useAuth(); // ✅ Use cart data from AuthContext
  const navigate = useNavigate();

  const [formData, setFormData] = useState<CustomerDetails>({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    zipCode: "",
  });

  const [isSubmitted, setIsSubmitted] = useState(false);

  // 🧮 Calculate total
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // ✏️ Handle input change
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // 🧾 Submit order
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.name && formData.email && formData.phone && formData.address) {
      setIsSubmitted(true);

      // ✅ Simulate sending order data (you can connect API later)
      const orderData = {
        customer: formData,
        items: cart,
        total,
        date: new Date().toISOString(),
      };

      console.log("✅ Order Placed:", orderData);

      // Clear form & cart after confirmation
      setTimeout(() => {
        setIsSubmitted(false);
        clearCart(); // 🧹 Empty cart from context
        navigate("/thank-you"); // redirect to thank-you or success page
      }, 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-6 sm:py-8 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
            <button
            onClick={() => navigate("/cart")}
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mb-3 sm:mb-4 transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="text-sm sm:text-base">Back</span>
          </button>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-1 sm:mb-2">
            Complete Your Order
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Review your items and enter delivery details
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Left Section */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Order Items */}
            <Card className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-2xl font-bold text-slate-900 mb-3 sm:mb-4">
                Order Items
              </h2>
              <div className="space-y-2 sm:space-y-3">
                {cart.length > 0 ? (
                  cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-slate-200 last:border-0"
                    >
                      <div className="flex items-start sm:items-center gap-3 sm:gap-4 w-full sm:flex-1">
                        <img
                          src={item.image || "/placeholder.svg"}
                          alt={item.name}
                          className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-lg bg-slate-200 flex-shrink-0"
                        />
                        <div className="flex-grow min-w-0">
                          <p className="font-semibold text-slate-900 text-sm sm:text-base truncate">
                            {item.name}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-500">
                            Qty: {item.quantity}
                          </p>
                        </div>
                      </div>
                      <p className="font-bold text-slate-900 text-sm sm:text-base flex-shrink-0">
                        ₹{(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500 text-sm sm:text-base">
                    No items in order
                  </p>
                )}
              </div>
            </Card>

            {/* Delivery Form */}
            <Card className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-2xl font-bold text-slate-900 mb-4 sm:mb-6 flex items-center gap-2">
                <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 flex-shrink-0" />
                <span>Delivery Details</span>
              </h2>

              <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1 sm:mb-2">
                    <User className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1 sm:mr-2" />
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    required
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1 sm:mb-2">
                    <Mail className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1 sm:mr-2" />
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="john@example.com"
                    required
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1 sm:mb-2">
                    <Phone className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1 sm:mr-2" />
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+91 98765 43210"
                    required
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                  />
                </div>

                {/* Address */}
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1 sm:mb-2">
                    <MapPin className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1 sm:mr-2" />
                    Street Address *
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="123 Main Street, Apartment 4B"
                    rows={3}
                    required
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm sm:text-base"
                  />
                </div>

                {/* City + Zip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1 sm:mb-2">
                      City
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="Pune"
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1 sm:mb-2">
                      Zip Code
                    </label>
                    <input
                      type="text"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      placeholder="411001"
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                    />
                  </div>
                </div>

                {/* Submit */}
                <Button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 sm:py-3 rounded-lg transition-colors mt-4 sm:mt-6 text-sm sm:text-base"
                >
                  Confirm Order
                </Button>
              </form>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-4 sm:p-6 sticky top-4 sm:top-8 bg-white">
              <h2 className="text-lg sm:text-2xl font-bold text-slate-900 mb-4 sm:mb-6">
                Order Summary
              </h2>

              <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                <div className="flex justify-between text-xs sm:text-sm text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold">
                    ₹{total.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-xs sm:text-sm text-slate-600">
                  <span>Shipping</span>
                  <span className="font-semibold text-green-600">Free</span>
                </div>
                <div className="border-t border-slate-200 pt-2 sm:pt-3 flex justify-between">
                  <span className="font-bold text-slate-900 text-sm sm:text-base">
                    Total
                  </span>
                  <span className="text-lg sm:text-2xl font-bold text-blue-600">
                    ₹{total.toLocaleString()}
                  </span>
                </div>
              </div>

              {isSubmitted && (
                <div className="p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2 mb-4">
                  <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-green-900 text-sm sm:text-base">
                      Order Confirmed!
                    </p>
                    <p className="text-xs sm:text-sm text-green-700">
                      Redirecting...
                    </p>
                  </div>
                </div>
              )}

              <div className="p-3 sm:p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs sm:text-sm text-blue-700">
                  ✓ Secure checkout with encrypted payment
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderList;
