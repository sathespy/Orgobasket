import React from "react"

interface Category {
  id: string
  name: string
}

const categories: Category[] = [
  { id: "fruits", name: "Fruits" },
  { id: "vegetables", name: "Vegetables" },
  { id: "dairy", name: "Dairy" },
  { id: "eggs", name: "Eggs & Meat" },
  { id: "bakery", name: "Bakery" },
  { id: "beverages", name: "Beverages" },
]

interface CategoryIconsProps {
  selectedCategory: string
  onSelectCategory: (category: string) => void
}

export default function CategoryIcons({ selectedCategory, onSelectCategory }: CategoryIconsProps) {
  return (
    <div className="py-8">
      <div className="flex flex-wrap items-center gap-6 mb-4">
        {/* Left div: Label + Select */}
        <div className="flex items-center gap-3">
          <label htmlFor="category-select" className="text-lg font-bold text-foreground">
            Shop by Category:
          </label>
          <select
            id="category-select"
            value={selectedCategory}
            onChange={(e) => onSelectCategory(e.target.value)}
            className="border border-border rounded-lg px-3 py-2 bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">All</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Right div: Horizontal scroll list */}
        <div className="flex gap-4 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent pb-2">
          {categories.map((category) => {
            const isSelected = selectedCategory === category.id
            return (
              <button
                key={category.id}
                onClick={() => onSelectCategory(category.id)}
                className={`whitespace-nowrap px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-md scale-105"
                    : "bg-card hover:bg-muted border border-border text-foreground"
                }`}
              >
                {category.name}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
