import { ShoppingCart, Search, MapPin, User, Clock } from "lucide-react"
import { useState } from "react";

export default function Header() {
  const [searchQuery, setSearchQuery] = useState("")

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md border-b border-border">
      {/* Top Bar */}
      <div className="bg-primary text-primary-foreground py-2 px-4">
        <div className="container mx-auto flex justify-between items-center text-sm">
          <div className="flex items-center gap-2">
            <MapPin size={16} />
            <span>Deliver to: Select Location</span>
          </div>

          {/* Delivery with icon */}
          <div className="flex items-center gap-1">
            <Clock size={16} />  {/* Icon before text */}
            <span>Delivery in 10 min</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo + Brand Name */}
          <div className="flex items-center gap-3 flex-shrink-0 mb-3 md:mb-0">
            <div className="flex flex-col">
              <span className="text-3xl md:text-4xl font-bold text-primary">
                Orgo<span className="text-accent">Basket</span>
              </span>
              <span className="text-sm md:text-base text-green-600 mt-1">
                Harvest Happiness
              </span>
            </div>
          </div>

          {/* Search + Right Actions */}
          <div className="flex flex-1 items-center gap-4 w-full">
            {/* Search Bar */}
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search for products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 pl-10 border border-border rounded-full focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <Search className="absolute left-3 top-2.5 text-muted-foreground" size={20} />
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 hover:text-accent transition">
                <User size={24} />
                <span className="hidden sm:inline text-sm">Account</span>
              </button>
              <button className="relative flex items-center gap-2 hover:text-accent transition">
                <ShoppingCart size={24} />
                <span className="hidden sm:inline text-sm">Cart</span>
                <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  0
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

    </header>
  )
}
