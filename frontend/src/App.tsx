import { Routes, Route, Navigate } from "react-router-dom";
import Header from "@/components/header";
import PromoBanners from "@/components/promo-banners";
import CategoryIcons from "@/components/category-icons";
import Footer from "@/components/footer";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext"; 
import ProductView from "./components/ProductView";
import Login from "@/components/Login";
import Register from "./components/Register";
import AccountPage from "./components/account";
import ProductList from "./components/ProductList";
import AddToCart from "./components/AddToCart";
import AllCategoriesProducts from "./components/AllCategoriesProducts";
import CategorySection from "./components/CategorySection";
import ChatBot from "./components/ChatBot";
import FloatingCartButton from "@/components/FloatingCartButton"; // ✅
import AdminChatPanel from "./components/admin/AdminChatPanel";

// import FloatingCartButton from "@/components/FloatingCartButton"; 

function HomePage() {
  return (
    <>
      <Header />
      <div className="container mx-auto px-4">
        <CategoryIcons />
        <PromoBanners />
        <CategorySection title="Categories" />
        <AllCategoriesProducts />
      </div>
      <ChatBot />
      <Footer />
      
      <FloatingCartButton /> 
      
    </>
  );
}


// ✅ Protected Route
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

// ✅ Main App
export default function App() {
  return (
    <AuthProvider>
      <CartProvider> {/* ✅ Now FloatingCartButton can use useCart() */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
          <Route path="/categories/:id" element={<ProductList />} />
          <Route path="/product/:id" element={<ProductView />} />
          <Route path="/cart" element={<AddToCart />} />
          <Route path="/admin/chat-support" element={<AdminChatPanel />} />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </CartProvider>
    </AuthProvider>
  );
}
