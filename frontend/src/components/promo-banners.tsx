// @ts-nocheck
import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { fetchBanners, Banner } from "@/components/banners-data"
import Marquee from "react-fast-marquee";
import { useNavigate } from "react-router-dom";
import axiosInstance from "@/Service/axiosInstance";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"

// ✅ Type for Special Offer
type SpecialOffer = {
  id: number
  product: {
    name: string
    image: string
  }
  offerPrice: number
  actualPrice: number
  minCartValue: number
}

// const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8181/backend"

export default function PromoBanners() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [currentBanner, setCurrentBanner] = useState(0)
  const [offers, setOffers] = useState<SpecialOffer[]>([])
  const [selectedOffer, setSelectedOffer] = useState<SpecialOffer | null>(null)

  // ✅ Load banners
  useEffect(() => {
    const loadBanners = async () => {
      const data = await fetchBanners()
      setBanners(data)
    }
    loadBanners()
  }, [])

  // ✅ Load active offers
 useEffect(() => {
  const loadOffers = async () => {
    try {
      // 🔹 Fetch using axiosInstance (baseURL already set)
      const res = await axiosInstance.get("/api/special-offers/active/light");

      // 🔹 Log raw data for debugging
      console.log("✅ Offer API Response:", res.data);

      // 🧠 Map backend structure → frontend structure
      const formattedOffers: SpecialOffer[] = res.data.map((item: any) => ({
        id: item.id,
        product: {
          name: `${item.productName}${item.variantName ? ` (${item.variantName})` : ""}`,
          image: item.imageUrl,
        },
        offerPrice: item.offerPrice,
        actualPrice: item.actualPrice,
        minCartValue: item.minCartValue,
      }));

      // 🔹 Set state
      setOffers(formattedOffers);
    } catch (err) {
      console.error("❌ Failed to fetch active offers:", err);
    }
  };

  loadOffers();
}, []);


  // ✅ Auto-slide banners
  useEffect(() => {
    if (banners.length === 0) return
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length)
    }, 5000)
    // console.log("Fetched banners:", banners);
    return () => clearInterval(timer)
  }, [banners])

  const nextBanner = () => setCurrentBanner((prev) => (prev + 1) % banners.length)
  const prevBanner = () => setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length)

 const getViewUrl = (image?: string) => {
    if (!image) return "/placeholder.jpg" // fallback
    if (image.startsWith("http") || image.startsWith("data:")) return image

    const fileName = image.replace(/^\/?uploads\//, "").trim()
    const baseUrl = axiosInstance.defaults.baseURL // ✅ backend base URL
    return `${baseUrl}/file/download/${fileName}`
  }
  const navigate = useNavigate();
  const handleShopNow = (categoryId:any) => {
    // console.log("category",categoryId)
    if (!categoryId) {
      console.error("No category ID found for this banner");
      return;
    }
     navigate(`/categories/${categoryId}`); // ✅ matches your route
  };


  return (
    <div className="relative w-full overflow-hidden bg-muted">
      {/* ✅ Animated Offer Scroller (React-based) */}
      {offers.length > 0 && (
        <div className="relative bg-gradient-to-r from-green-700 via-green-600 to-green-700 text-white py-3 shadow-md border-b border-green-500">
          <Marquee
            gradient={false}
            pauseOnHover={true}
            speed={60}
            className="cursor-pointer"
          >
   {offers
  .filter((offer) => offer.product) // ✅ skip offers without a valid product
  .map((offer) => (
    <span
      key={offer.id}
      onClick={() => setSelectedOffer(offer)}
      className="mx-10 flex items-center gap-2 hover:scale-110 transition-all duration-300"
    >
      <span className="text-yellow-300 animate-bounce">🎉</span>
      <span className="text-white text-base">
        Buy above ₹{offer.minCartValue} & get{" "}
        <span className="font-semibold underline decoration-yellow-300">
          {offer.product?.name || "Unknown Product"}
        </span>{" "}
        for{" "}
        <span className="text-yellow-300 font-bold">
          ₹{offer.offerPrice}
        </span>{" "}
        (MRP ₹{offer.actualPrice})
      </span>
    </span>
  ))}
          </Marquee>
        </div>
      )}
      {/* ✅ Offer Detail Popup */}
      {selectedOffer && (
        <Dialog open={!!selectedOffer} onOpenChange={() => setSelectedOffer(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold text-green-700 flex items-center gap-2">
                🎉 Special Offer Details
              </DialogTitle>
              <DialogDescription className="text-gray-600">
                Get exclusive product deals when you shop above the minimum cart value!
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col items-center gap-4 py-4">
              <img
                src={getViewUrl(selectedOffer.product.image)}
                alt={selectedOffer.product.name}
                className="w-32 h-32 object-cover rounded-lg shadow-md border border-green-100"
              />
              <div className="text-center space-y-1">
                <h3 className="text-xl font-bold text-green-700">
                  {selectedOffer.product.name}
                </h3>
                <p className="text-gray-700">
                  Original Price: <span className="line-through">₹{selectedOffer.actualPrice}</span>
                </p>
                <p className="text-lg font-semibold text-yellow-600">
                  Offer Price: ₹{selectedOffer.offerPrice}
                </p>
                <p className="text-sm text-gray-500">
                  *Minimum cart value required: ₹{selectedOffer.minCartValue}
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* ✅ Banners Carousel */}
      <div className="container mx-auto px-4 py-6">
        <div className="relative rounded-lg overflow-hidden shadow-lg">
          <div className="relative h-64 md:h-80">
            {banners.map((banner, index) => (
              <div
                key={banner.id}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${index === currentBanner ? "opacity-100" : "opacity-0"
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

                  {/* ✅ Overlay */}
                  <div className="absolute inset-0 bg-black/40 z-10" />

                  {/* ✅ Text Content */}
                  <div className="relative z-20 text-center text-white px-4">
                    <h2 className="text-3xl md:text-4xl font-bold mb-2">{banner.title}</h2>
                    <p className="text-lg md:text-xl mb-4">{banner.subtitle}</p>

                    {/* ✅ Shop Now Button */}
                    <button
                      onClick={() => handleShopNow(banner.redirectTo)}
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
                className={`w-2 h-2 rounded-full transition-all duration-300 ${index === currentBanner ? "bg-white w-6" : "bg-white/50"
                  }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
