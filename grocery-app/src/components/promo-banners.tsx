import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { fetchBanners, Banner } from "@/components/banners-data"
import { useNavigate } from "react-router-dom" // ✅ for navigation

export default function PromoBanners() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [currentBanner, setCurrentBanner] = useState(0)
  const navigate = useNavigate() // ✅ initialize navigate

  // ✅ Load banners from backend
  useEffect(() => {
    const loadBanners = async () => {
      const data = await fetchBanners()
      setBanners(data)
    }
    loadBanners()
  }, [])

  // ✅ Auto-slide effect
  useEffect(() => {
    if (banners.length === 0) return
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [banners])

  const nextBanner = () => {
    if (banners.length === 0) return
    setCurrentBanner((prev) => (prev + 1) % banners.length)
  }

  const prevBanner = () => {
    if (banners.length === 0) return
    setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length)
  }

  if (banners.length === 0) {
    return (
      <div className="text-center py-10 text-gray-500">
        Loading banners...
      </div>
    )
  }

  // ✅ Get image view URL
  const getViewUrl = (image: string) => {
    if (!image) return "/placeholder.jpg"
    if (image.startsWith("http") || image.startsWith("data:")) return image
    const fileName = image.replace(/^\/?uploads\//, "").trim()
    const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8181/backend"
    return `${baseUrl}/file/download/${fileName}`
  }

  // ✅ Handle Shop Now click
 const handleShopNow = (banner: Banner) => {
  if (banner.redirectTo) {
    navigate(`/categories/${banner.redirectTo}`)   // ✅ Correct path as per your App route
  } else {
    console.warn("⚠️ No redirectTo field found for this banner")
  }
}

  return (
    <div className="relative w-full overflow-hidden bg-muted">
      <div className="container mx-auto px-4 py-6">
        <div className="relative rounded-lg overflow-hidden shadow-lg">
          {/* Banner Carousel */}
          <div className="relative h-64 md:h-80">
            {banners.map((banner, index) => (
              <div
                key={banner.id}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  index === currentBanner ? "opacity-100" : "opacity-0"
                }`}
              >
                <div className="w-full h-full relative overflow-hidden flex items-center justify-center">
                  {/* ✅ Background Image */}
                  <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat z-0"
                    style={{
                      backgroundImage: `url(${getViewUrl(banner.image)})`,
                    }}
                  />

                  {/* ✅ Transparent overlay */}
                  <div className="absolute inset-0 bg-black/40 z-10" />

                  {/* ✅ Text Content */}
                  <div className="relative z-20 text-center text-white px-4">
                    <h2 className="text-3xl md:text-4xl font-bold mb-2">{banner.title}</h2>
                    <p className="text-lg md:text-xl mb-4">{banner.subtitle}</p>

                    {/* ✅ Shop Now Button */}
                    <button
                      onClick={() => handleShopNow(banner)}
                      className="bg-white text-primary px-6 py-2 rounded-full font-semibold hover:shadow-lg transition"
                    >
                      Shop Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ✅ Navigation Buttons */}
          <button
            onClick={prevBanner}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/80 hover:bg-white p-2 rounded-full transition"
          >
            <ChevronLeft size={24} className="text-primary" />
          </button>
          <button
            onClick={nextBanner}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/80 hover:bg-white p-2 rounded-full transition"
          >
            <ChevronRight size={24} className="text-primary" />
          </button>

          {/* ✅ Dots Indicator */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentBanner(index)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index === currentBanner ? "bg-white w-6" : "bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
