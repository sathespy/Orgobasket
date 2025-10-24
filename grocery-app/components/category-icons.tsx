"use client"

import { Apple, Leaf, Milk, Egg, Utensils, Coffee, Wine, Zap } from "lucide-react"

const categories = [
  { id: "fruits", name: "Fruits", icon: Apple, color: "text-red-500" },
  { id: "vegetables", name: "Vegetables", icon: Leaf, color: "text-green-500" },
  { id: "dairy", name: "Dairy", icon: Milk, color: "text-blue-500" },
  { id: "eggs", name: "Eggs & Meat", icon: Egg, color: "text-yellow-600" },
  { id: "bakery", name: "Bakery", icon: Utensils, color: "text-orange-500" },
  { id: "beverages", name: "Beverages", icon: Coffee, color: "text-amber-700" },
  { id: "alcohol", name: "Alcohol", icon: Wine, color: "text-purple-600" },
  { id: "snacks", name: "Snacks", icon: Zap, color: "text-pink-500" },
]

interface CategoryIconsProps {
  selectedCategory: string
  onSelectCategory: (category: string) => void
}

export default function CategoryIcons({ selectedCategory, onSelectCategory }: CategoryIconsProps) {
  return (
    <div className="py-8">
      <h2 className="text-2xl font-bold mb-6 text-foreground">Shop by Category</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-4">
        {/* All Categories Button */}
        <button
          onClick={() => onSelectCategory("all")}
          className={`flex flex-col items-center justify-center p-4 rounded-lg transition-all ${
            selectedCategory === "all"
              ? "bg-primary text-primary-foreground shadow-lg scale-105"
              : "bg-card hover:bg-muted border border-border"
          }`}
        >
          <div className="text-3xl mb-2">🛒</div>
          <span className="text-sm font-semibold text-center">All</span>
        </button>

        {/* Category Icons */}
        {categories.map((category) => {
          const IconComponent = category.icon
          const isSelected = selectedCategory === category.id

          return (
            <button
              key={category.id}
              onClick={() => onSelectCategory(category.id)}
              className={`flex flex-col items-center justify-center p-4 rounded-lg transition-all ${
                isSelected
                  ? "bg-primary text-primary-foreground shadow-lg scale-105"
                  : "bg-card hover:bg-muted border border-border"
              }`}
            >
              <IconComponent className={`w-8 h-8 mb-2 ${isSelected ? "text-primary-foreground" : category.color}`} />
              <span className="text-xs font-semibold text-center">{category.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
