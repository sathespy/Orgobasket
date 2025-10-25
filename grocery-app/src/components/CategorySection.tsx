import { useRef } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useNavigate } from "react-router-dom"

interface Category {
  id: number
  name: string
  image: string
  link: string
}

interface CategorySectionProps {
  title: string
  categories: Category[]
}

export default function CategorySection({ title, categories }: CategorySectionProps) {
  const navigate = useNavigate()
  const scrollRef = useRef<HTMLDivElement>(null)

  // Scroll left/right by card width * 5
  const scrollAmount = 285 * 5 + 16 * 5 // card width + gap

  const scrollLeft = () => {
    if (scrollRef.current) scrollRef.current.scrollBy({ left: -scrollAmount, behavior: "smooth" })
  }

  const scrollRight = () => {
    if (scrollRef.current) scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" })
  }

  return (
    <div className="py-8 relative bg-gray-50">
      {/* Section Title with arrows */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-foreground">{title}</h2>
          <div className="h-1 w-12 bg-primary rounded-full"></div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={scrollLeft}
            className="bg-white p-2 rounded-full shadow hover:bg-gray-100"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={scrollRight}
            className="bg-white p-2 rounded-full shadow hover:bg-gray-100"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Categories */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scroll-smooth hide-scrollbar"
      >
        {categories.map((category) => (
          <div
            key={category.id}
            onClick={() => navigate(category.link)}
            className="min-w-[285px] flex-shrink-0 bg-card rounded-lg overflow-hidden border border-border hover:shadow-md transition-all duration-300 cursor-pointer text-center"
          >
            <div className="relative h-56 overflow-hidden bg-muted">
              <img
                src={category.image || "/placeholder.svg"}
                alt={category.name}
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
              />
            </div>
            <div className="p-3">
              <h3 className="font-semibold text-sm text-foreground truncate">{category.name}</h3>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
