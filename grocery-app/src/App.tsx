import { useState } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import Header from "@/components/header"
import PromoBanners from "@/components/promo-banners"
import CategoryIcons from "@/components/category-icons"
import ProductSection from "@/components/product-section"

import Footer from "@/components/footer"
import AdminDashboard from "@/components/admin/AdminDashboard"
import { AuthProvider, useAuth } from "@/context/AuthContext";
import ProductView from "./components/ProductView";

import Login from "@/components/Login";
import Register from "./components/Register";
import AccountPage from "./components/account"
import ProductList from "./components/ProductList"
import AddToCart from "./components/AddToCart"
import AllCategoriesProducts from "./components/AllCategoriesProducts"
import CategorySection from "./components/CategorySection"

function HomePage() {

  return (
    <>
      <Header />
      <div className="container mx-auto px-4">
        <CategoryIcons />
        <PromoBanners />
         <CategorySection title="Categories" />

        <AllCategoriesProducts />  {/* ✅ Corrected */}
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
         <Route path="/product/:id" element={<ProductView />} /> {/* ✅ added */}
        <Route path="/cart" element={<AddToCart />} />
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
