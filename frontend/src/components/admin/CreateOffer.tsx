"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import axiosInstance from "@/Service/axiosInstance";


export default function CreateOffer() {
  const [offers, setOffers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [offerData, setOfferData] = useState({
    productId: "",
    variantId: "",
    offerPrice: "",
    minCartValue: "",
  });
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  // utils/imageUtils.ts
  const getViewUrl = (image?: string): string => {
    if (!image) return "/placeholder.jpg"; // default placeholder

    // If it's already a valid URL or base64 data
    if (image.startsWith("http") || image.startsWith("data:")) return image;

    // Remove leading /uploads/ if present
    const fileName = image.replace(/^\/?uploads\//, "").trim();

    // Use axios base URL (defined in axiosInstance)
    const baseUrl = axiosInstance.defaults.baseURL ;

    return `${baseUrl}/file/download/${fileName}`;
  };

  // ✅ Fetch offers
  const fetchOffers = async () => {
    try {
      const res = await axiosInstance.get("/api/special-offers/light");
      if (Array.isArray(res.data)) setOffers(res.data);
    } catch (err) {
      console.error("Error fetching offers:", err);
    }
  };

  // ✅ Fetch products
  const fetchProducts = async () => {
    try {
      const res = await axiosInstance.get("/api/products");
      if (Array.isArray(res.data)) setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  useEffect(() => {
    fetchOffers();
    fetchProducts();
  }, []);

  const selectedProduct = Array.isArray(products)
    ? products.find((p) => p.id === Number(offerData.productId))
    : null;

  const productVariants = selectedProduct?.variants || [];

  // ✅ Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "productId") {
      setOfferData((prev) => ({ ...prev, [name]: value, variantId: "" }));
    } else {
      setOfferData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // ✅ Submit new offer
  const handleSubmit = async () => {
    if (!offerData.productId || !offerData.variantId || !offerData.offerPrice || !offerData.minCartValue) {
      alert("⚠ Please fill all fields before creating the offer.");
      return;
    }

    try {
      setLoading(true);
      await axiosInstance.post("/api/special-offers/create", null, { params: offerData });
      alert("🎉 Offer created successfully!");
      setOfferData({ productId: "", variantId: "", offerPrice: "", minCartValue: "" });
      setFormOpen(false);
      fetchOffers();
    } catch (err) {
      console.error("❌ Error creating offer:", err);
      alert("Failed to create offer.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete offer
  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this offer?")) return;
    try {
      await axiosInstance.delete(`/api/special-offers/${id}`);
      alert("🗑️ Offer deleted successfully!");
      fetchOffers();
    } catch (err) {
      console.error("Error deleting offer:", err);
    }
  };

  // ✅ Toggle offer active/inactive
  const handleToggle = async (id: number, newStatus: boolean) => {
    try {
      await axiosInstance.put(`/api/special-offers/${id}/toggle`, null, {
        params: { active: newStatus },
      });
      alert(newStatus ? "✅ Offer activated successfully!" : "🚫 Offer deactivated successfully!");
      fetchOffers();
    } catch (err) {
      console.error("Error toggling offer:", err);
      alert("Failed to toggle offer status.");
    }
  };

  // ✅ FRONTEND UI
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">🎁 Special Offers</h2>
          <Button onClick={() => setFormOpen(true)} className="bg-green-600 hover:bg-green-700 text-white">
            + Create Offer
          </Button>
        </div>

        {/* Offers List */}
        {offers.length === 0 ? (
          <p className="text-gray-500 italic">No offers found.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {offers.map((offer) => (
              <Card
                key={offer.id}
                className="shadow-md border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow duration-300"
              >
                {/* 🖼️ Offer Image */}
                {offer.imageUrl && offer.imageUrl.trim() !== "" ? (
                  <img
                    src={getViewUrl(offer.imageUrl)}
                    alt={offer.productName}
                    className="w-full h-44 object-cover rounded-t-2xl transition-transform duration-300 hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.src = "/fallback-image.png";
                    }}
                  />
                ) : (
                  <div className="w-full h-44 bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
                    No Image Available
                  </div>
                )}

                <CardContent className="p-4">
                  {/* 🏷️ Product Info */}
                  <h3 className="font-semibold text-lg text-gray-800 truncate">
                    {offer.productName || "Unknown Product"}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Variant: {offer.variantName || "N/A"}
                  </p>

                  {/* 💰 Offer Details */}
                  <div className="mt-2">
                    <p className="text-sm text-gray-700 font-medium">
                      Offer Price: <span className="text-green-600">₹{offer.offerPrice}</span>
                    </p>
                    <p className="text-sm text-gray-600">
                      Min Cart Value: ₹{offer.minCartValue}
                    </p>
                  </div>

                  {/* 🟢 Status */}
                  <p
                    className={`text-sm font-semibold mt-2 ${offer.active ? "text-green-600" : "text-red-500"
                      }`}
                  >
                    {offer.active ? "🟢 Active" : "🔴 Inactive"}
                  </p>

                  {/* Buttons */}
                  <div className="flex flex-col gap-2 mt-3">
                    <Button
                      onClick={() => handleToggle(offer.id, !offer.active)}
                      className={`w-full ${offer.active
                          ? "bg-yellow-500 hover:bg-yellow-600"
                          : "bg-green-600 hover:bg-green-700"
                        } text-white`}
                    >
                      {offer.active ? "Deactivate" : "Activate"}
                    </Button>

                    <Button
                      onClick={() => handleDelete(offer.id)}
                      className="w-full bg-red-500 hover:bg-red-600 text-white"
                    >
                      Delete Offer
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Create Offer Modal */}
        <AnimatePresence>
          {formOpen && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <h2 className="text-xl font-bold mb-4 text-gray-800 text-center">
                  🛒 Create Special Offer
                </h2>

                {/* Product Selection */}
                <div className="mb-3">
                  <Label>Select Product</Label>
                  <select
                    name="productId"
                    value={offerData.productId}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg p-2 mt-1 focus:ring-2 focus:ring-green-400 focus:outline-none"
                  >
                    <option value="">Select a product</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Variant Selection */}
                {offerData.productId && (
                  <div className="mb-3">
                    <Label>Select Variant</Label>
                    <select
                      name="variantId"
                      value={offerData.variantId}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg p-2 mt-1 focus:ring-2 focus:ring-green-400 focus:outline-none"
                    >
                      <option value="">Select a variant</option>
                      {productVariants.map((v: any) => (
                        <option key={v.id} value={v.id}>
                          {v.variantName} — ₹{v.price}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Offer Price */}
                <div className="mb-3">
                  <Label>Offer Price (₹)</Label>
                  <input
                    type="number"
                    name="offerPrice"
                    value={offerData.offerPrice}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg p-2 mt-1"
                  />
                </div>

                {/* Min Cart Value */}
                <div className="mb-5">
                  <Label>Min Cart Value (₹)</Label>
                  <input
                    type="number"
                    name="minCartValue"
                    value={offerData.minCartValue}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg p-2 mt-1"
                  />
                </div>

                <div className="flex justify-between">
                  <Button
                    onClick={() => setFormOpen(false)}
                    className="bg-gray-400 hover:bg-gray-500 text-white"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    {loading ? "Creating..." : "Create Offer"}
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
