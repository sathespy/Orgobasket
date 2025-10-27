import React, { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
    topSellingProducts,
    dailySupplyProducts,
    bestDealsProducts,
    freshDealsProducts,
    Product,
} from "./products-data";
import Header from "./header";
import Footer from "./footer";
import CategoryIcons from "./category-icons";
import { useAuth } from "@/context/AuthContext";

const ProductList: React.FC = () => {
    const [searchParams] = useSearchParams();
    const categoryName = searchParams.get("name") || "all";
    const { addToCart ,cart } = useAuth();

    // Combine all product arrays
    const allProducts: Product[] = [
        ...topSellingProducts,
        ...dailySupplyProducts,
        ...bestDealsProducts,
        ...freshDealsProducts,
    ];

    useEffect(()=>{
        console.log("Contxt",cart);
    });
    // Filter products based on category name
    const filteredProducts =
        categoryName && categoryName !== "all"
            ? allProducts.filter(
                (product) =>
                    product.category.toLowerCase() === categoryName.toLowerCase()
            )
            : allProducts;

    return (
        <>
            <Header />
            <CategoryIcons />

            <div className="container mx-auto px-4 py-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-800">
                    {categoryName !== "all"
                        ? `${categoryName.toUpperCase()}`
                        : "All Products"}
                </h2>

                {filteredProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {filteredProducts.map((product) => (
                            <div
                                key={product.id}
                                className="border rounded-xl shadow-md hover:shadow-lg transition-all bg-white overflow-hidden flex flex-col justify-between"
                            >
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="w-full h-48 object-cover"
                                />
                                <div className="p-4 flex flex-col flex-grow justify-between">
                                    {/* Product Info */}
                                    <div>
                                        <h3 className="font-semibold text-lg mb-1">{product.name}</h3>
                                        <p className="text-gray-500 text-sm capitalize">{product.category}</p>

                                        <div className="flex justify-between items-center mt-2">
                                            <span className="text-primary font-semibold text-lg">
                                                ₹{product.price}
                                            </span>
                                            <span className="text-gray-400 line-through text-sm">
                                                ₹{product.originalPrice}
                                            </span>
                                        </div>

                                        {product.badge && (
                                            <span className="inline-block mt-2 bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                                                {product.badge}
                                            </span>
                                        )}
                                    </div>

                                    {/* ✅ Action Buttons */}
                                    <div className="mt-4 flex items-center justify-between">
                                        <button
                                            onClick={() => addToCart({ ...product, quantity: 1 })}
                                            className="flex items-center gap-2 bg-blue-600 text-white text-sm px-3 py-2 rounded-md hover:bg-blue-700 transition"
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth={2}
                                                stroke="currentColor"
                                                className="w-4 h-4"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m12-9l2 9m-6-9v9"
                                                />
                                            </svg>
                                            Add to Cart
                                        </button>

                                        <button className="bg-green-600 text-white text-sm px-3 py-2 rounded-md hover:bg-green-700 transition">
                                            Buy Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-600">No products found for this category.</p>
                )}

            </div>
            <Footer />
        </>
    );
};

export default ProductList;
