import { useEffect, useState } from "react";
import axiosInstance from "@/Service/axiosInstance";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Offer = {
  id: number;
  productName: string;
  variantName: string;
  actualPrice: number;
  offerPrice: number;
  minCartValue: number;
  active: boolean;
  imageUrl?: string;
};

type CartItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
};

export default function SpecialOffer() {
  const BASE_URL = "http://localhost:8181/backend";
  const [offers, setOffers] = useState<Offer[]>([]);
  const [cart, setCart] = useState<CartItem[]>([
    { id: 1, name: "Organic Rice", price: 80, quantity: 1 },
    { id: 2, name: "Wheat Flour", price: 90, quantity: 1 },
  ]);

  // ✅ Fetch offers with detailed logging
  useEffect(() => {
    console.log("🔄 Fetching special offers...");

    axiosInstance
      .get(`/api/special-offers/active/light`)
      .then((res) => {
        console.log("✅ Full API Response:", res);
        console.log("✅ Offer Data:", res.data);

        if (Array.isArray(res.data)) {
          setOffers(res.data);
        } else {
          console.warn("⚠️ Offer data is not an array. Received:", res.data);
          setOffers([]);
        }
      })
      .catch((err) => {
        console.error("❌ Failed to fetch active offers:", err);
      });
  }, []);

  const totalCartValue = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleAddOfferProduct = (offer: Offer) => {
    console.log("🛒 Adding Offer Product to Cart:", offer);

    setCart((prev) => [
      ...prev,
      {
        id: offer.id,
        name: `${offer.productName} (${offer.variantName})`,
        price: offer.offerPrice,
        quantity: 1,
      },
    ]);

    alert(`🎉 ${offer.productName} added to cart for ₹${offer.offerPrice}`);
  };

  const getViewUrl = (image?: string) => {
    if (!image) {
      console.log("🖼️ No image provided, using placeholder");
      return "/placeholder.jpg";
    }

    if (image.startsWith("http") || image.startsWith("data:")) {
      return image;
    }

    const fileName = image.replace(/^\/?uploads\//, "").trim();
    const finalUrl = `${BASE_URL}/file/download/${fileName}`;
    console.log("🖼️ Resolved image URL:", finalUrl);
    return finalUrl;
  };

  console.log("🧾 Current Offers:", offers);
  console.log("🛍️ Current Cart:", cart);
  console.log("💰 Total Cart Value:", totalCartValue);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex flex-col items-center py-10 px-4">
      {/* ✅ Marquee Banner */}
      {offers.length > 0 && (
        <div className="w-full bg-green-600 text-white py-3 mb-6 overflow-hidden rounded-lg shadow-md">
          <div className="overflow-hidden whitespace-nowrap animate-marquee">
            {offers.map((offer) => (
              <span key={offer.id} className="mx-8 text-sm font-medium">
                🎉 Buy above ₹
                <span className="font-bold">{offer.minCartValue}</span> & get{" "}
                <span className="font-bold">{offer.productName}</span> for ₹
                <span className="font-bold text-yellow-300">
                  {offer.offerPrice}
                </span>{" "}
                (MRP ₹{offer.actualPrice}) 🎉
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ✅ Offer and Cart Section */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ✅ Offer Card */}
        <Card className="shadow-lg border-green-200 rounded-2xl">
          <CardHeader className="text-center border-b pb-3">
            <CardTitle className="text-xl font-bold text-green-700">
              Special Offer Details 🎁
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4 mt-3">
            {offers.length === 0 ? (
              <p className="text-center text-gray-500 py-6">
                No active offers right now.
              </p>
            ) : (
              offers.map((offer) => {
                const eligible = totalCartValue >= offer.minCartValue;
                console.log(
                  `🎯 Offer: ${offer.productName} | Eligible: ${eligible}`
                );

                return (
                  <div
                    key={offer.id}
                    className="flex flex-col md:flex-row md:items-center justify-between bg-green-50 hover:bg-green-100 border border-green-100 p-4 rounded-lg transition-all"
                  >
                    <div className="flex items-center gap-3 mb-3 md:mb-0">
                      <img
                        src={getViewUrl(offer.imageUrl)}
                        alt={offer.productName}
                        className="w-16 h-16 object-cover rounded-lg border"
                      />
                      <div>
                        <p className="font-semibold text-gray-800">
                          {offer.productName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {offer.variantName}
                        </p>
                        <p className="text-sm text-gray-700">
                          Original Price: ₹
                          <span className="line-through">
                            {offer.actualPrice}
                          </span>
                        </p>
                        <p className="text-sm text-green-700 font-bold">
                          Offer Price: ₹{offer.offerPrice}
                        </p>
                        <p className="text-xs text-gray-500">
                          *Min cart value: ₹{offer.minCartValue}
                        </p>
                      </div>
                    </div>

                    {eligible ? (
                      <Button
                        onClick={() => handleAddOfferProduct(offer)}
                        className="bg-green-600 hover:bg-green-700 text-white text-sm"
                      >
                        Claim Offer
                      </Button>
                    ) : (
                      <p className="text-xs text-gray-500 text-center md:text-right">
                        Add ₹{offer.minCartValue - totalCartValue} more to unlock
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* ✅ Cart Section */}
        <Card className="shadow-lg border-green-100 rounded-2xl">
          <CardHeader className="text-center border-b pb-3">
            <CardTitle className="text-lg font-semibold text-green-700">
              Your Cart 🛒
            </CardTitle>
          </CardHeader>

          <CardContent>
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex justify-between py-2 border-b text-sm text-gray-700"
              >
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
            <p className="text-right font-semibold mt-3 text-green-700">
              Total: ₹{totalCartValue}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
