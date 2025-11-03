import React, { useState } from "react";
import {
  ArrowLeft,
  Check,
  Heart,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const ProductView: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [added, setAdded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState({
    label: "1 kg",
    price: 100,
    mrp: 142,
    discount: 30,
  });

  // ✅ Product details
  const product = {
    name: "Red Label Natural Care Tea Chai Made With 5 Ayurvedic Herbs",
    brand: "Red Label",
    ratings: 7314,
    reviews: 34,
    description:
      "Red Label Natural Care Tea is a unique blend of 5 Ayurvedic ingredients — Tulsi, Ashwagandha, Mulethi, Ginger, and Cardamom. It helps support immunity and overall wellness while delivering a rich, flavorful taste.",
    images: [
      "https://m.media-amazon.com/images/I/51wMdVj-xEL._AC_UF894%2C1000_QL80_.jpg",
      "https://instamart-media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Ch_600/NI_CATALOG/IMAGES/CIW/2024/12/9/4bc1ec3d-059a-4cc4-976a-e8931b2f9ee1_365_1.png",
      "https://m.media-amazon.com/images/I/613yBwq7wiL._AC_UF894%2C1000_QL80_.jpg",
      "https://m.media-amazon.com/images/I/51xk3cUDjUL._AC_UF894%2C1000_QL80_.jpg",
    ],
    variants: [
      { label: "1 kg", price: 100, mrp: 142, discount: 30 },
      { label: "500 g", price: 36.48, mrp: 48, discount: 24 },
      { label: "250 g", price: 18.24, mrp: 24, discount: 24 },
    ],
  };

  // ✅ Related product list (with real images)
  const relatedProducts = [
    {
      name: "Tata Tea Gold",
      price: 145,
      image: "https://m.media-amazon.com/images/I/61H1zW8qKuL._SL1500_.jpg",
    },
    {
      name: "Brooke Bond Taj Mahal Tea",
      price: 160,
      image: "https://m.media-amazon.com/images/I/71c42AtWgjL._SL1500_.jpg",
    },
    {
      name: "Society Tea Classic",
      price: 110,
      image: "https://m.media-amazon.com/images/I/71E0L92Z8DL._SL1500_.jpg",
    },
    {
      name: "Wagh Bakri Premium Leaf Tea",
      price: 130,
      image: "https://m.media-amazon.com/images/I/61GfbKZ8m3L._SL1000_.jpg",
    },
    {
      name: "Lipton Green Tea - Pure & Light",
      price: 210,
      image: "https://m.media-amazon.com/images/I/61s1JqT1iPL._SL1500_.jpg",
    },
    {
      name: "Tata Tea Agni Strong Leaf Tea",
      price: 98,
      image: "https://m.media-amazon.com/images/I/71QMMurhfOL._SL1500_.jpg",
    },
  ];

  const handleAddToCart = () => {
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleSelectVariant = (variant: any) => {
    setSelectedVariant(variant);
    setIsDropdownOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* 🔙 Back Button */}
      <button
        onClick={() => window.history.back()}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft size={20} /> Back
      </button>

      {/* 🫖 Product Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
        {/* LEFT IMAGES */}
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible">
            {product.images.map((img, index) => (
              <img
                key={index}
                src={img}
                alt={`thumb-${index}`}
                className={`w-20 h-20 object-cover border rounded-md cursor-pointer transition-all duration-300 ${
                  index === selectedImage
                    ? "border-green-600 scale-105 shadow-lg"
                    : "border-gray-200 hover:border-gray-300"
                }`}
                onClick={() => setSelectedImage(index)}
              />
            ))}
          </div>

          <div className="flex-1 flex justify-center items-center bg-gray-50 rounded-lg shadow-md relative overflow-hidden group">
            <img
              src={product.images[selectedImage]}
              alt={product.name}
              className="max-h-[480px] object-contain rounded-md transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>

        {/* RIGHT DETAILS */}
        <div>
          <p className="text-sm text-gray-500">{product.brand}</p>
          <h1 className="text-3xl font-semibold text-gray-800 mb-3">
            {product.name}
          </h1>

          <div className="flex items-center text-sm text-gray-500 mb-2">
            ⭐ {product.ratings.toLocaleString()} Ratings & {product.reviews} Reviews
          </div>

          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl font-bold text-gray-900">
              ₹{selectedVariant.price}
            </span>
            <span className="text-gray-400 line-through text-lg">
              ₹{selectedVariant.mrp}
            </span>
            <span className="text-green-600 font-semibold">
              {selectedVariant.discount}% OFF
            </span>
          </div>

          <p className="text-sm text-gray-500 mb-4">(Inclusive of all taxes)</p>

          {/* Buttons */}
          <div className="flex gap-3 mb-6">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleAddToCart}
              className={`flex items-center justify-center gap-2 px-8 py-3 rounded-lg font-semibold text-white transition-all duration-300 shadow-md ${
                added ? "bg-green-600" : "bg-red-600 hover:bg-red-700"
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {added ? (
                  <motion.div
                    key="added"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center justify-center gap-2"
                  >
                    <Check size={20} /> Added
                  </motion.div>
                ) : (
                  <motion.div
                    key="add"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2"
                  >
                    <img
                      src="https://cdn-icons-png.flaticon.com/512/1170/1170678.png"
                      alt="Cart Icon"
                      className="w-5 h-5"
                    />
                    Add to Basket
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            <button
              onClick={() => setSaved(!saved)}
              className={`px-6 py-3 rounded-lg border flex items-center gap-2 font-semibold transition ${
                saved
                  ? "bg-red-100 text-red-600 border-red-300"
                  : "text-gray-600 border-gray-300 hover:bg-gray-50"
              }`}
            >
              <Heart
                size={20}
                className={saved ? "fill-red-500 text-red-500" : ""}
              />
              {saved ? "Saved" : "Save"}
            </button>
          </div>

          {/* Dropdown */}
          <div className="relative mt-4 w-full md:w-2/3 mb-6">
            <h3 className="text-gray-800 font-semibold mb-2">Pack sizes</h3>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full border border-gray-300 bg-white p-3 rounded-lg flex justify-between items-center hover:border-green-500"
            >
              <span className="font-medium text-gray-700">
                {selectedVariant.label} — ₹{selectedVariant.price}
              </span>
              {isDropdownOpen ? (
                <ChevronUp size={18} className="text-gray-600" />
              ) : (
                <ChevronDown size={18} className="text-gray-600" />
              )}
            </button>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2 }}
                  className="relative mt-1 bg-white border border-gray-200 rounded-lg shadow-md overflow-hidden z-10 max-h-40 overflow-y-auto"
                >
                  {product.variants.map((variant) => (
                    <button
                      key={variant.label}
                      onClick={() => handleSelectVariant(variant)}
                      className={`w-full flex justify-between items-center text-left px-4 py-2 text-sm text-gray-700 hover:bg-green-50 ${
                        selectedVariant.label === variant.label
                          ? "bg-green-100 font-semibold border-l-4 border-green-500"
                          : ""
                      }`}
                    >
                      <span>{variant.label}</span>
                      <span>₹{variant.price}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Description */}
          <div className="mt-8">
            <h3 className="text-gray-800 font-semibold mb-2">
              Product Description
            </h3>
            <p className="text-gray-600 leading-relaxed">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* ✅ Related Products Section */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          Related Products
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {relatedProducts.map((item, index) => (
            <div
              key={index}
              className="bg-white p-4 rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-40 object-contain mb-3 transition-transform duration-300 hover:scale-105"
              />
              <h3 className="text-gray-800 font-medium text-sm mb-1 line-clamp-2">
                {item.name}
              </h3>
              <p className="text-green-600 font-semibold">₹{item.price}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductView;
