// @ts-nocheck
import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  Heart,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  getProductById,
  getProductsByCategory,
  ProductDTO,
  VariantDTO,
} from "@/api/products";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import axiosInstance from "@/Service/axiosInstance";
import Swal from "sweetalert2";

const ProductView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<ProductDTO[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<VariantDTO | null>(null);
  const [added, setAdded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const { addToCart } = useAuth();

  // Robust URL builder for images
  const getViewUrl = (image?: string) => {
    if (!image) return "/placeholder.jpg";

    // If it's already a full URL or a data URI, return as-is
    if (image.startsWith("http") || image.startsWith("data:")) return image;

    // If image already contains 'file/download', treat it as a path and join with base if needed
    if (image.includes("file/download")) {
      // If starts with '/', attach to baseURL without duplicating slashes
      if (image.startsWith("/")) {
        return `${(axiosInstance.defaults.baseURL || "").replace(/\/$/, "")}${image}`;
      }
      // else maybe it's already a relative path including 'file/download'
      return `${(axiosInstance.defaults.baseURL || "").replace(/\/$/, "")}/${image}`;
    }

    // Otherwise strip any leading /uploads/ or / and take last segment as filename
    const fileName = image.replace(/^\/?uploads\//, "").replace(/^\/+/, "").trim();

    // encode filename to be safe
    const encoded = encodeURIComponent(fileName);

    const base = (axiosInstance.defaults.baseURL || "").replace(/\/$/, "");
    return `${base}/file/download/${encoded}`;
  };

  // Fetch product + related products
  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      const data = await getProductById(Number(id));
      if (data) {
        setProduct(data);
        if (data.variants?.length) {
          setSelectedVariant(data.variants[0]);
          setSelectedImage(0);
        } else {
          setSelectedVariant(null);
          setSelectedImage(0);
        }

        if (data.categoryId) {
          const res = await getProductsByCategory(data.categoryId);
          if (res && res.products) {
            setRelatedProducts(res.products.filter((p) => p.id !== data.id));
          }
        }
      }
    };
    fetchData();
  }, [id]);

  // If selectedVariant changes, guard selectedImage to valid index
  useEffect(() => {
    if (!selectedVariant) {
      setSelectedImage(0);
      return;
    }
    const imgs = selectedVariant.images || [];
    if (imgs.length === 0) {
      setSelectedImage(0);
    } else if (selectedImage >= imgs.length) {
      setSelectedImage(0);
    }
  }, [selectedVariant]);

  const handleAddToCart = async () => {
  if (!product || !selectedVariant) return;

  try {
    // ✅ Retrieve logged-in user details
    const userData = localStorage.getItem("user");
    if (!userData) {
      Swal.fire({
        title: "Login Required",
        text: "Please login to continue shopping.",
        icon: "warning",
        confirmButtonText: "OK",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    // ✅ Fix userId parsing (depends on your Auth structure)
    const user = JSON.parse(userData);
    const userId = user?.userId || user?.id?.userId;


    if (!userId) {
      throw new Error("User ID not found in localStorage.");
    }

    // ✅ Construct payload
    const payload = {
      userId,
      productId: product.id,
      variantId: selectedVariant.id,
      quantity: 1,
    };

    console.log("🟢 Add to Cart Payload:", payload);

    // ✅ Match your backend endpoint
    // (If your backend uses `/api/cart` POST for add, use that)
    const res = await axiosInstance.post("/api/cart", payload);

    console.log("✅ Added to cart:", res.data);

    Swal.fire({
      title: "Added to Cart!",
      text: `${product.name} added successfully.`,
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  } catch (err) {
    console.error("❌ Add to cart failed:", err);

    Swal.fire({
      title: "Add to cart failed!",
      text:
        err.response?.data?.message ||
        err.message ||
        "Something went wrong. Try again later.",
      icon: "error",
    });
  }
};

  const handleSelectVariant = (variant: VariantDTO) => {
    setSelectedVariant(variant);
    setSelectedImage(0);
    setIsDropdownOpen(false);
  };

  if (!product) {
    return (
      <p className="text-center text-gray-500 py-10">Loading product details...</p>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Back Button */}
      <button
        onClick={() => window.history.back()}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft size={20} /> Back
      </button>

      {/* Product Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
        {/* LEFT IMAGES */}
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible">
            {selectedVariant?.images?.map((img, index) => (
              <img
                key={index}
                src={getViewUrl(img)}
                alt={`thumb-${index}`}
                className={`w-20 h-20 object-cover border rounded-md cursor-pointer transition-all duration-300 ${index === selectedImage
                  ? "border-green-600 scale-105 shadow-lg"
                  : "border-gray-200 hover:border-gray-300"
                  }`}
                onClick={() => setSelectedImage(index)}
              />
            ))}

            {/* If no thumbnails available, show placeholder thumb */}
            {(!selectedVariant?.images || selectedVariant.images.length === 0) && (
              <img
                src="/placeholder.jpg"
                alt="placeholder-thumb"
                className="w-20 h-20 object-cover border rounded-md"
              />
            )}
          </div>

          <div className="flex-1 flex justify-center items-center bg-gray-50 rounded-lg shadow-md relative overflow-hidden group p-6">
            {/* Make main image fill width while preserving aspect ratio */}
            <img
              src={getViewUrl(selectedVariant?.images?.[selectedImage])}
              alt={product.name}
              onError={(e) => {
                // fallback to placeholder if remote fails
                (e.target as HTMLImageElement).src = "/placeholder.jpg";
              }}
              className="max-h-[480px] w-full object-contain rounded-md transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>

        {/* RIGHT DETAILS */}
        <div>
          <p className="text-sm text-gray-500">{product.categoryName}</p>
          <h1 className="text-3xl font-semibold text-gray-800 mb-3">
            {product.name}
          </h1>

          {/* Price */}
          <div className="flex flex-col mb-3">
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-gray-900">
                ₹{selectedVariant?.price ?? 0}
              </span>
              {selectedVariant?.mrp && selectedVariant.mrp > selectedVariant.price && (
                <>
                  <span className="text-gray-400 line-through text-lg">
                    ₹{selectedVariant.mrp}
                  </span>
                  <span className="text-green-600 font-semibold">
                    {Math.round(
                      ((selectedVariant.mrp - selectedVariant.price) /
                        selectedVariant.mrp) *
                      100
                    )}
                    % OFF
                  </span>
                </>
              )}
            </div>

            {selectedVariant?.mrp && selectedVariant.mrp > selectedVariant.price && (
              <p className="text-sm text-green-700 mt-1 font-medium">
                You Save ₹{(selectedVariant.mrp - selectedVariant.price).toFixed(2)}!
              </p>
            )}
          </div>

          <p className="text-sm text-gray-500 mb-4">(Inclusive of all taxes)</p>

          {/* Buttons */}
          <div className="flex gap-3 mb-6">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleAddToCart}
              className={`flex items-center justify-center gap-2 px-8 py-3 rounded-lg font-semibold text-white transition-all duration-300 shadow-md bg-green-600 hover:bg-green-700`}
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
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center justify-center gap-2"
                  >
                    <img
                      src="https://cdn-icons-png.flaticon.com/512/1170/1170678.png"
                      alt="Cart Icon"
                      className="w-5 h-5"
                    />
                    Add to Cart
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          {/* Variant Dropdown */}
          {product.variants && product.variants.length > 1 && (
            <div className="relative mt-4 w-full md:w-2/3 mb-6">
              <h3 className="text-gray-800 font-semibold mb-2">Available Variants</h3>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full border border-gray-300 bg-white p-3 rounded-lg flex justify-between items-center hover:border-green-500"
              >
                <span className="font-medium text-gray-700">
                  {selectedVariant?.variantName} — ₹{selectedVariant?.price}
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
                        key={variant.id}
                        onClick={() => handleSelectVariant(variant)}
                        className={`w-full flex justify-between items-center text-left px-4 py-2 text-sm text-gray-700 hover:bg-green-50 ${selectedVariant?.id === variant.id
                          ? "bg-green-100 font-semibold border-l-4 border-green-500"
                          : ""
                          }`}
                      >
                        <span>{variant.variantName}</span>
                        <span>₹{variant.price}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Description */}
          <div className="mt-8">
            <h3 className="text-gray-800 font-semibold mb-2">Product Description</h3>
            <p className="text-gray-600 leading-relaxed">
              {product.description || "No description available."}
            </p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Related Products
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {relatedProducts.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate(`/product/${item.id}`)}
                className="bg-white p-4 rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer hover:scale-105"
              >
                <img
                  src={getViewUrl(item.variants?.[0]?.images?.[0])}
                  alt={item.name}
                  className="w-full h-40 object-contain mb-3 transition-transform duration-300 hover:scale-105"
                />
                <h3 className="text-gray-800 font-medium text-sm mb-1 line-clamp-2">
                  {item.name}
                </h3>
                <p className="text-green-600 font-semibold">
                  ₹{item.variants?.[0]?.price}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductView;
