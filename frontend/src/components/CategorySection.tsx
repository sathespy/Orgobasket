import { useRef, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { fetchCategories, Category } from "@/api/categories";
import { useAuth } from "@/context/AuthContext";

interface CategorySectionProps {
  title: string;
}

const getViewUrl = (image?: string) => {
  if (!image) return "/placeholder.jpg";
  if (image.startsWith("http") || image.startsWith("data:")) return image;

  const baseUrl =
    import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8181/backend";
  const fileName = image.replace(/^\/?uploads\//, "").trim();
  return `${baseUrl}/file/download/${fileName}`;
};

export default function CategorySection({ title }: CategorySectionProps) {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const { selectedCategory, setSelectedCategory } = useAuth();

  // Fetch categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await fetchCategories();
        setCategories(
          data.map((c) => ({ ...c, link: `/categories/${c.id}` }))
        );
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Could not load categories.");
        setLoading(false);
      }
    };
    loadCategories();
  }, []);

  // Check if scroll buttons are needed
  const checkScroll = () => {
    const el = scrollRef.current;
    if (el) {
      setCanScrollLeft(el.scrollLeft > 0);
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth);
    }
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll);
    window.addEventListener("resize", checkScroll);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  useEffect(() => {
    requestAnimationFrame(checkScroll);
  }, [categories]);

  const handleScroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollAmount = direction === "left" ? -285 : 285; // card width
    el.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  const handleCategoryClick = (category: Category) => {
    setSelectedCategory(category.name);
    navigate(`/categories/${category.id}?name=${encodeURIComponent(category.name)}`);
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedName = e.target.value;
    setSelectedCategory(selectedName);
    const selectedCat = categories.find((c) => c.name === selectedName);
    if (selectedCat) {
      navigate(`/categories/${selectedCat.id}?name=${encodeURIComponent(selectedCat.name)}`);
    } else if (selectedName === "all") {
      navigate("/categories/all");
    }
  };

  if (loading) return <div className="py-8 text-center">Loading categories...</div>;
  if (error) return <div className="py-8 text-center text-red-500">{error}</div>;

  return (
    <div className="py-6 relative bg-gray-50">
      <div className="flex items-center justify-between mb-4 px-4">
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>

        {/* Dropdown */}
        {/* <select
          value={selectedCategory}
          onChange={handleSelectChange}
          className="border border-gray-300 rounded-lg px-3 py-2 bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="all">All</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select> */}
      </div>

      {/* Scrollable category cards */}
      <div className="relative">
        {canScrollLeft && (
          <button
            onClick={() => handleScroll("left")}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-background/90 hover:bg-background shadow-md rounded-full p-2"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
        )}
        {canScrollRight && (
          <button
            onClick={() => handleScroll("right")}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-background/90 hover:bg-background shadow-md rounded-full p-2"
          >
            <ChevronRight className="w-5 h-5 text-foreground" />
          </button>
        )}

        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scroll-smooth pb-2 px-4 hide-scrollbar"
        >
          {categories.map((category) => {
            const isSelected = selectedCategory === category.name;
            return (
              <div
                key={category.id}
                onClick={() => handleCategoryClick(category)}
                className={`min-w-[285px] flex-shrink-0 bg-card rounded-lg overflow-hidden border border-border cursor-pointer transition-all duration-300 ${
                  isSelected ? "shadow-lg scale-105" : "hover:shadow-md"
                }`}
              >
                <div className="relative h-56 overflow-hidden bg-muted">
                  <img
                    src={getViewUrl(category.image)}
                    alt={category.name}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder.jpg"; }}
                  />
                </div>
                <div className="p-3 text-center">
                  <h3 className="font-semibold text-sm text-foreground truncate">
                    {category.name}
                  </h3>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hide scrollbars */}
      <style>{`
        .hide-scrollbar {
          scrollbar-width: none; 
          -ms-overflow-style: none; 
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none; 
        }
      `}</style>
    </div>
  );
}
