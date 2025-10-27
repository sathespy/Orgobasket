import { ShoppingCart, Search, MapPin, User, Clock } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const { user, cart } = useAuth(); // 👈 use cart from context

  const handleAccountClick = () => {
    if (!user) navigate("/login");
    else navigate("/account");
  };

  const handleCartClick = () => {
    if (!user) navigate("/login");
    else navigate("/cart");
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md border-b border-border">
      {/* Top Bar */}
      <div className="bg-primary text-primary-foreground py-2 px-4">
        <div className="container mx-auto flex justify-between items-center text-sm">
          <div className="flex items-center gap-2">
            <MapPin size={16} />
            <span>Deliver to: Select Location</span>
          </div>

          <div className="flex items-center gap-1">
            <Clock size={16} />
            <span>Delivery in 10 min</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <div
            className="flex-shrink-0 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <h1 className="text-2xl font-bold text-primary">
              <span className="text-accent">Orgo</span>Basket
            </h1>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 pl-10 border border-border rounded-full focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <Search
                className="absolute left-3 top-2.5 text-muted-foreground"
                size={20}
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-6">
            <button
              onClick={handleAccountClick}
              className="flex items-center gap-2 hover:text-accent transition"
            >
              <User size={24} />
              <span className="hidden sm:inline text-sm">
                {user ? user.name || "Account" : "Login"}
              </span>
            </button>

            <button
              onClick={handleCartClick}
              className="relative flex items-center gap-2 hover:text-accent transition"
            >
              <ShoppingCart size={24} />
              <span className="hidden sm:inline text-sm">Cart</span>
              {/* ✅ Dynamic Cart Count */}
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
