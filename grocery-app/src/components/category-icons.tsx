import React, { useRef, useState, useEffect } from "react"
import { ChevronRight, ChevronLeft } from "lucide-react"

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
  { id: "snacks", name: "Snacks" },
  { id: "frozen", name: "Frozen Foods" },
]

interface CategoryIconsProps {
  selectedCategory: string
  onSelectCategory: (category: string) => void
}

export default function CategoryIcons({ selectedCategory, onSelectCategory }: CategoryIconsProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const handleScroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = direction === "left" ? -200 : 200
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" })
    }
  }

  const checkScroll = () => {
    const el = scrollRef.current
    if (el) {
      setCanScrollLeft(el.scrollLeft > 0)
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth)
    }
  }

  useEffect(() => {
    const el = scrollRef.current
    if (el) {
      checkScroll()
      el.addEventListener("scroll", checkScroll)
    }
    window.addEventListener("resize", checkScroll)
    return () => {
      el?.removeEventListener("scroll", checkScroll)
      window.removeEventListener("resize", checkScroll)
    }
  }, [])

  return (
    <div className="py-2 rounded-lg relative">
      {/* Responsive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 lg:grid-cols-12 items-center gap-4 mb-2 p-3 rounded-md">

        {/* Left side: Label + Select */}
        <div className="md:col-span-3 lg:col-span-2 flex items-center gap-3 bg-primary text-primary-foreground p-2 rounded-md">
          {/* Left Side Labels stacked vertically */}
          <div className="flex flex-col leading-tight">
            <label
              htmlFor="category-select"
              className="text-base font-medium whitespace-nowrap"
            >
              Shop by
            </label>
            <label
              htmlFor="category-select"
              className="text-lg font-bold whitespace-nowrap -mt-1"
            >
              Category:
            </label>
          </div>

          {/* Dropdown */}
          <select
            id="category-select"
            value={selectedCategory}
            onChange={(e) => onSelectCategory(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary w-full"
          >
            <option value="all">All</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>


        {/* Right side: Scrollable category list */}
        <div className="md:col-span-9 lg:col-span-10 relative rounded-md">
          {/* Left Arrow Button */}
          {canScrollLeft && (
            <button
              onClick={() => handleScroll("left")}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-background/90 hover:bg-background shadow-md rounded-full p-2"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
          )}

          {/* Scrollable container */}
          <div
            ref={scrollRef}
            className="flex gap-4 overflow-x-auto scroll-smooth pb-2 p-2 rounded-md hide-scrollbar"
          >
            {categories.map((category) => {
              const isSelected = selectedCategory === category.id
              return (
                <button
                  key={category.id}
                  onClick={() => onSelectCategory(category.id)}
                  className={`whitespace-nowrap px-5 py-2 rounded-lg text-sm font-semibold transition-all ${isSelected
                      ? "bg-primary text-primary-foreground shadow-md scale-105"
                      : "bg-card hover:bg-muted border border-border text-foreground"
                    }`}
                >
                  {category.name}
                </button>
              )
            })}
          </div>

          {/* Right Arrow Button */}
          {canScrollRight && (
            <button
              onClick={() => handleScroll("right")}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-background/90 hover:bg-background shadow-md rounded-full p-2"
            >
              <ChevronRight className="w-5 h-5 text-foreground" />
            </button>
          )}
        </div>
      </div>

      {/* Hide scrollbar */}
      <style>{`
        .hide-scrollbar {
          scrollbar-width: none; /* Firefox */
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none; /* Chrome, Safari, Edge */
        }
      `}</style>
    </div>
  )
}
