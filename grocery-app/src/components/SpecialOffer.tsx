import { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Offer = {
  id: number;
  productId: number;
  product: { name: string; price: number; image?: string };
  offerPrice: number;
  minCartValue: number;
  active: boolean;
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
  const [eligibleOffers, setEligibleOffers] = useState<Offer[]>([]);

  // ✅ Fetch active offers
  useEffect(() => {
    axios
      .get(`${BASE_URL}/api/special-offers/active`)
      .then((res) => setOffers(res.data))
      .catch((err) => console.error("Failed to fetch active offers:", err));
  }, []);

  const totalCartValue = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // ✅ Check eligibility for each offer
  useEffect(() => {
    const eligible = offers.filter((offer) => totalCartValue >= offer.minCartValue);
    setEligibleOffers(eligible);
  }, [offers, totalCartValue]);

  const handleAddOfferProduct = (offer: Offer) => {
    setCart((prev) => [
      ...prev,
      {
        id: offer.productId,
        name: offer.product?.name,
        price: offer.offerPrice,
        quantity: 1,
      },
    ]);
    alert(`🎉 ${offer.product?.name} added to cart for ₹${offer.offerPrice}`);
  };

  const getViewUrl = (image?: string) => {
    if (!image) return "/placeholder.jpg";
    if (image.startsWith("http") || image.startsWith("data:")) return image;
    const fileName = image.replace(/^\/?uploads\//, "").trim();
    return `${BASE_URL}/file/download/${fileName}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex flex-col items-center py-10 px-4">
      {/* ✅ Marquee Section */}
      {offers.length > 0 && (
        <div className="w-full bg-green-600 text-white py-3 mb-6 overflow-hidden rounded-lg shadow-md">
          <div className="overflow-hidden whitespace-nowrap">
            {offers.map((offer) => (
              <span key={offer.id} className="mx-8 text-sm font-medium">
                🎁 Get{" "}
                <span className="font-bold">{offer.product?.name}</span> for{" "}
                <span className="font-bold text-yellow-300">
                  ₹{offer.offerPrice}
                </span>{" "}
                on spending ₹{offer.minCartValue} or more! 💚
              </span>
            ))}</div>
        </div>
      )}

      {/* ✅ Offers + Cart Section */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ✅ Offer Display */}
        <Card className="shadow-lg border-green-200 rounded-2xl">
          <CardHeader className="text-center border-b pb-3">
            <CardTitle className="text-xl font-bold text-green-700">
              Active Special Offers 🎉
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
                return (
                  <div
                    key={offer.id}
                    className="flex items-center justify-between bg-green-50 hover:bg-green-100 border border-green-100 p-3 rounded-lg transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={getViewUrl(offer.product?.image)}
                        alt={offer.product?.name}
                        className="w-14 h-14 object-cover rounded-lg border"
                      />
                      <div>
                        <p className="font-semibold text-gray-800">
                          {offer.product?.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          Spend ₹{offer.minCartValue} → Get it for{" "}
                          <span className="text-green-700 font-bold">
                            ₹{offer.offerPrice}
                          </span>{" "}
                          (was ₹{offer.product?.price})
                        </p>
                      </div>
                    </div>

                    {eligible ? (
                      <Button
                        onClick={() => handleAddOfferProduct(offer)}
                        className="bg-green-600 hover:bg-green-700 text-white text-sm"
                      >
                        Claim
                      </Button>
                    ) : (
                      <p className="text-xs text-gray-500">
                        Add ₹{offer.minCartValue - totalCartValue} more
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
