import { useState } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import Header from "@/components/header"
import PromoBanners from "@/components/promo-banners"
import CategoryIcons from "@/components/category-icons"
import ProductSection from "@/components/product-section"
import CategorySection from "./components/CategorySection"
import Footer from "@/components/footer"
import AdminDashboard from "@/components/admin/AdminDashboard"
import { AuthProvider, useAuth } from "@/context/AuthContext";

import {
  categories,
  topSellingProducts,
  dailySupplyProducts,
  bestDealsProducts,
  freshDealsProducts,
} from "@/components/products-data";
import Login from "@/components/Login";
import Register from "./components/Register";
import AccountPage from "./components/account"
import ProductList from "./components/ProductList"
import AddToCart from "./components/AddToCart"
import OrderList from "./components/OrderList"

function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState("all")

  return (
    <>
      <Header />
      <div className="container mx-auto px-4">
        <CategoryIcons />
        <PromoBanners />
        <CategorySection title="Categories" categories={categories} />
        <ProductSection title="Top Selling Products" products={topSellingProducts} />
        <ProductSection title="Daily Supply Products" products={dailySupplyProducts} />
        <ProductSection title="Best Deals" products={bestDealsProducts} />
        <ProductSection title="Fresh Deals" products={freshDealsProducts} />
      </div>
      <Footer />
    </>
  );
}

// Protected Route
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/*" element={<AdminDashboard />} />
        <Route path="/categories/:id" element={<ProductList />} />
        <Route path="/cart" element={<AddToCart />} />
        <Route path="/order" element={<OrderList />} />
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <h2 className="text-center mt-10">Your shopping cart</h2>
            </ProtectedRoute>
          }
        />
      </Routes>
    </AuthProvider>
  );
}
