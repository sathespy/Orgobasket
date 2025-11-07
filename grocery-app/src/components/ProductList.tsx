import React, { useEffect, useState } from "react";
import Header from "./header";
// ✅ missing import fixed
import { useNavigate, useParams } from "react-router-dom";
import Footer from "./footer";
import CategoryIcons from "./category-icons";
import { getProductsByCategory, ProductDTO, VariantDTO } from "@/api/products";

import { motion, AnimatePresence } from "framer-motion";
import { Check, ShoppingCart } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import AddToCart from "./AddToCart";

// import { useNavigate, useParams } from "react-router-dom"; // ✅ only once
// other imports...

// ✅ Product Interface
interface Product {
  id: number;
  name: string;
  category: string;
  variants: VariantDTO[];
  selectedVariant: VariantDTO;
  badge?: string;
  description?: string;
}

const ProductList: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [addedProductId, setAddedProductId] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  // const navigate = useNavigate(); // ✅ define navigate here
  const { addToCart } = useAuth();
  const { id } = useParams<{ id: string }>();
  const categoryId = Number(id);
  const navigate = useNavigate();
  const [categoryName, setCategoryName] = useState<string>("");

  // ✅ Build correct image URLhandleAddToCart
  const getViewUrl = (image?: string) => {
    if (!image) return "/placeholder.jpg";
    if (image.startsWith("http") || image.startsWith("data:")) return image;
    const baseUrl =
      import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8181/backend";
    const fileName = image.replace(/^\/?uploads\//, "").trim();
    return `${baseUrl}/file/download/${fileName}`;
  };

  // ✅ Map backend ProductDTO → frontend Product
  const mapProduct = (p: ProductDTO): Product => {
    const variants = p.variants && p.variants.length > 0
      ? p.variants
      : [
        {
          id: 0,
          variantName: "Default",
          price: 0,
          mrp: 0,
          stockQty: 0,
          rating: 0,
          images: ["/placeholder.jpg"],
          productId: p.id!,
        },
      ];

    return {
      id: p.id!,
      name: p.name,
      category: p.categoryName ?? "Uncategorized",
      variants,
      selectedVariant: variants[0],
      badge: p.badge,
      description: p.description,
      openDropdown: false, // ✅ added to manage open state
    };

  };

  // ✅ Fetch products from API
  const fetchProducts = async (pageNum: number = 0) => {
    setLoading(true);
    try {
      const { products: apiProducts, totalPages } = await getProductsByCategory(
        categoryId,
        pageNum,
        20
      );
      console.log("Product list ", products)
      const mapped = apiProducts.map(mapProduct);
      setProducts(mapped);
      setTotalPages(totalPages);

      // ✅ Auto-detect category name from first product
      if (mapped.length > 0 && mapped[0].category) {
        setCategoryName(mapped[0].category);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (categoryId) fetchProducts(0);
    const userId = Number(localStorage.getItem("userId"));
    console.log("USER ID   ",userId);
  }, [categoryId]);

  // ✅ Handle variant change
  const handleVariantChange = (productId: number, variantId: number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
            ...p,
            selectedVariant:
              p.variants.find((v) => v.id === variantId) ?? p.selectedVariant,
          }
          : p
      )
    );
  };

  // const handleAddToCart = (product: Product) => {
  //   const imageUrl = getViewUrl(product.selectedVariant.images?.[0]);

  //   addToCart?.({
  //     id: product.id,
  //     name: product.name,
  //     price: product.selectedVariant.price,
  //     quantity: 1,
  //     category: product.category,
  //     image: imageUrl, // ✅ include full image URL
  //     variantId: product.selectedVariant.id,
  //   });

  //   setAddedProductId(product.id);
  //   setTimeout(() => setAddedProductId(null), 1500);
  // };

  // ✅ Page change
  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchProducts(newPage);
  };

  //Add To Cart
  const handleAddToCart = async (product: Product) => {
    try {
      const userId = Number(localStorage.getItem("userId"));
      if (!userId) {
        alert("Please login to continue");
        return;
      }

      const payload = {
        userId,
        productId: product.id,
        variantId: product.selectedVariant.id,
        quantity: 1,
        unitPrice: product.selectedVariant.price,
        totalPrice: product.selectedVariant.price * 1,
      };

      // const res = await AddToCart(payload);
      console.log("Added to cart:",payload);

      setAddedProductId(product.id);
      setTimeout(() => setAddedProductId(null), 1500);
    } catch (err) {
      console.error("Failed to add to cart:", err);
      alert("Error adding item to cart. Please try again.");
    }
  };

  return (
    <>
      <Header />
      <CategoryIcons />

      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <p className="text-gray-600 text-center py-8">
            Loading products...
          </p>
        ) : (
          <>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">
              {categoryName || "Products"}
            </h2>

            {console.log("Product List ", products)}
            {products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product) => {
                  const isAdded = addedProductId === product.id;
                  const { selectedVariant } = product;

                  return (
                    <motion.div
                      key={product.id}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => navigate(`/product/${product.id}`)} // ✅ navigate to view page
                      className="border rounded-xl shadow-md hover:shadow-lg transition-all bg-white overflow-hidden flex flex-col justify-between relative"
                    >
                      {/* ✅ Stylish Discount Badge */}
                      {selectedVariant.mrp && selectedVariant.mrp > selectedVariant.price && (
                        <div className="absolute top-2 left-2 z-10">
                          <div className="relative bg-gradient-to-r from-green-600 to-green-500 text-white text-[13px] font-bold px-3 py-[3px] rounded-tr-md rounded-bl-md shadow-lg tracking-wide flex items-center gap-1">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="w-3 h-3 text-white"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={3}
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3" />
                            </svg>
                            {Math.round(
                              ((selectedVariant.mrp - selectedVariant.price) / selectedVariant.mrp) * 100
                            )}% OFF
                          </div>
                        </div>
                      )}

                      <img
                        src={getViewUrl(selectedVariant.images[0])}
                        alt={product.name}
                        className="w-full h-48 object-cover"
                      />

                      <div className="p-4 flex flex-col flex-grow justify-between relative">
                        <div className="flex-grow">
                          <h3 className="font-semibold text-lg mb-1">{product.name}</h3>
                          <p className="text-gray-500 text-sm capitalize">{product.category}</p>

                          {/* ✅ Price + Discount + Savings */}
                          <div className="mt-2">
                            <div className="flex justify-between items-center">
                              <span className="text-primary font-semibold text-lg">
                                ₹{selectedVariant.price}
                              </span>
                              {selectedVariant.mrp && selectedVariant.mrp > selectedVariant.price && (
                                <>
                                  <span className="text-gray-400 line-through text-sm">
                                    ₹{selectedVariant.mrp}
                                  </span>
                                  {/* <span className="text-green-600 text-sm font-semibold">
                                    {Math.round(
                                      ((selectedVariant.mrp - selectedVariant.price) / selectedVariant.mrp) * 100
                                    )}% OFF
                                  </span> */}
                                </>
                              )}
                            </div>

                            {selectedVariant.mrp && selectedVariant.mrp > selectedVariant.price && (
                              <p className="text-sm text-green-700 font-medium mt-1">
                                You Save ₹{(selectedVariant.mrp - selectedVariant.price).toFixed(2)}!
                              </p>
                            )}
                          </div>

                          {product.badge && (
                            <span className="inline-block mt-2 bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                              {product.badge}
                            </span>
                          )}

                          {/* ✅ Improved Dropdown */}
                          {product.variants.length > 1 && (
                            <div
                              className="relative mt-3 z-20"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                onClick={() =>
                                  setProducts((prev) =>
                                    prev.map((p) =>
                                      p.id === product.id
                                        ? { ...p, openDropdown: !p.openDropdown }
                                        : { ...p, openDropdown: false }
                                    )
                                  )
                                }
                                className="w-full border border-gray-300 bg-white px-3 py-2 rounded-lg flex justify-between items-center hover:border-green-500 transition"
                              >
                                <span className="text-sm font-medium text-gray-700">
                                  {selectedVariant?.variantName || "Select Variant"} — ₹
                                  {selectedVariant?.price}
                                </span>
                                {product.openDropdown ? (
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4 text-gray-600"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M5 15l7-7 7 7"
                                    />
                                  </svg>
                                ) : (
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4 text-gray-600"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M19 9l-7 7-7-7"
                                    />
                                  </svg>
                                )}
                              </button>

                              <AnimatePresence>
                                {product.openDropdown && (
                                  <motion.div
                                    initial={{ opacity: 0, y: -5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -5 }}
                                    transition={{ duration: 0.2 }}
                                    className="absolute z-30 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden"
                                    style={{ maxHeight: "180px", overflowY: "auto" }} // ✅ prevents overflow
                                  >
                                    {product.variants.map((variant) => (
                                      <button
                                        key={variant.id}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleVariantChange(product.id, variant.id);
                                          setProducts((prev) =>
                                            prev.map((p) =>
                                              p.id === product.id
                                                ? { ...p, openDropdown: false }
                                                : p
                                            )
                                          );
                                        }}
                                        className={`w-full flex justify-between items-center text-left px-3 py-2 text-sm hover:bg-green-50 ${selectedVariant.id === variant.id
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
                        </div>

                        {/* ✅ Green Add to Cart Button — stays below dropdown */}
                        <div className="mt-4 relative z-10">
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAddToCart(product);
                            }}
                            whileTap={{ scale: 0.95 }}
                            className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all shadow-md ${isAdded
                              ? "bg-green-600 text-white"
                              : "bg-green-500 text-white hover:bg-green-600"
                              }`}
                          >
                            <AnimatePresence mode="wait" initial={false}>
                              {isAdded ? (
                                <motion.div
                                  key="added"
                                  initial={{ scale: 0, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0, opacity: 0 }}
                                  transition={{ duration: 0.3 }}
                                  className="flex items-center gap-2"
                                >
                                  <Check className="w-5 h-5" />
                                  <span>Added!</span>
                                </motion.div>
                              ) : (
                                <motion.div
                                  key="add"
                                  initial={{ scale: 0.8, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.8, opacity: 0 }}
                                  transition={{ duration: 0.3 }}
                                  className="flex items-center gap-2"
                                >
                                  <ShoppingCart className="w-5 h-5" />
                                  <span>Add to Cart</span>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>

                  );
                })}
              </div>
            ) : (
              <p className="text-gray-600">
                No products found for this category.
              </p>
            )}

            {/* ✅ Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-6 gap-2">
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => handlePageChange(i)}
                    className={`px-3 py-1 border rounded ${page === i
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-700"
                      }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </>
  );

};

export default ProductList;
