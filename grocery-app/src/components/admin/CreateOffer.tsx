import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";

export default function CreateOffer() {
  const [offerData, setOfferData] = useState({
    productId: "",
    offerPrice: "",
    minCartValue: "",
  });
  const [products, setProducts] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const BASE_URL = "http://localhost:8181/backend";

  // ✅ Fetch all products
  useEffect(() => {
    axios
      .get(`${BASE_URL}/api/products`)
      .then((res) => setProducts(res.data))
      .catch((err) => console.error("Failed to fetch products:", err));
  }, []);

  // ✅ Fetch all offers (active + inactive)
  useEffect(() => {
    axios
      .get(`${BASE_URL}/api/special-offers`)
      .then((res) => {
        setOffers(res.data);
      })
      .catch((err) => {
        console.warn("Failed to fetch offers:", err);
      });
  }, []);

  // ✅ Toggle offer active/inactive
  const handleToggleActive = async (id: number, newState: boolean) => {
    try {
      const res = await axios.put(
        `${BASE_URL}/api/special-offers/${id}/toggle`,
        null,
        { params: { active: newState } }
      );

      setOffers((prev) =>
        prev.map((offer) =>
          offer.id === id ? { ...offer, active: res.data.active } : offer
        )
      );

      alert(`Offer is now ${newState ? "Active ✅" : "Inactive ⛔"}`);
    } catch (err) {
      console.error("Failed to toggle offer status:", err);
      alert("❌ Error updating offer status. Check backend logs.");
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setOfferData({ ...offerData, [e.target.name]: e.target.value });
  };

  // ✅ Create offer
  const handleSubmit = async () => {
    if (!offerData.productId || !offerData.offerPrice || !offerData.minCartValue) {
      alert("⚠️ Please fill all fields before creating the offer.");
      return;
    }

    try {
      const res = await axios.post(
        `${BASE_URL}/api/special-offers/create`,
        null,
        {
          params: {
            productId: offerData.productId,
            offerPrice: offerData.offerPrice,
            minCartValue: offerData.minCartValue,
          },
        }
      );

      alert("✅ Offer created successfully!");
      setOffers([...offers, res.data]);
      setOfferData({ productId: "", offerPrice: "", minCartValue: "" });
    } catch (err) {
      console.error("Error creating offer:", err);
      alert("❌ Failed to create offer. Check backend or console.");
    }
  };

  // ✅ Image helper
  const getViewUrl = (image?: string) => {
    if (!image) return "/placeholder.jpg";
    if (image.startsWith("http") || image.startsWith("data:")) return image;

    const baseUrl =
      import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8181/backend";
    const fileName = image.replace(/^\/?uploads\//, "").trim();
    return `${baseUrl}/file/download/${fileName}`;
  };

   // ✅ Delete Offer
  const handleDeleteOffer = async (id: number) => {
    const confirmDelete = window.confirm(
      "🗑️ Are you sure you want to delete this special offer?"
    );
    if (!confirmDelete) return;

    try {
      await axios.delete(`${BASE_URL}/api/special-offers/${id}`);
      setOffers((prev) => prev.filter((offer) => offer.id !== id));
      alert("✅ Offer deleted successfully!");
    } catch (err) {
      console.error("Failed to delete offer:", err);
      alert("❌ Error deleting offer. Check backend logs.");
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-green-50 to-white flex flex-col items-center py-12 px-6">
      {/* 🏷️ Header */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-green-700 tracking-tight">
          Create Special Offer 🎁
        </h1>
        <p className="text-gray-600 mt-2">
          Add new discounts and manage all your product offers easily.
        </p>
      </div>

      {/* ✅ Offer creation form */}
      <Card className="w-full max-w-lg shadow-lg border border-green-200 bg-white/80 backdrop-blur-md mb-10">
        <CardHeader className="border-b border-green-100 bg-green-50">
          <CardTitle className="text-xl text-green-700 font-semibold">
            New Offer Details
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-5 mt-4">
          {/* Product */}
          <div>
            <Label className="font-medium text-gray-700">Select Product</Label>
            <select
              name="productId"
              value={offerData.productId}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2 mt-1 focus:ring-2 focus:ring-green-400 focus:outline-none"
            >
              <option value="">Select a product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — ₹{p.price}
                </option>
              ))}
            </select>
          </div>

          {/* Offer Price */}
          <div>
            <Label className="font-medium text-gray-700">Offer Price (₹)</Label>
            <Input
              name="offerPrice"
              type="number"
              value={offerData.offerPrice}
              onChange={handleChange}
              className="mt-1"
              placeholder="e.g. 50"
            />
          </div>

          {/* Minimum Cart Value */}
          <div>
            <Label className="font-medium text-gray-700">
              Minimum Cart Value (₹)
            </Label>
            <Input
              name="minCartValue"
              type="number"
              value={offerData.minCartValue}
              onChange={handleChange}
              className="mt-1"
              placeholder="e.g. 200"
            />
          </div>

          <Button
            onClick={handleSubmit}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 mt-2"
          >
            Create Offer
          </Button>
        </CardContent>
      </Card>

      {/* ✅ Offers Section */}
      {offers.length > 0 && (
        <div className="w-full max-w-5xl mt-6">
          <h2 className="text-2xl font-bold text-green-700 mb-4 text-center">
            All Special Offers
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {offers.map((offer) => (
              <Card
                key={offer.id}
                className="border border-green-100 shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                <div className="flex items-center gap-4 p-4 border-b border-green-50 bg-green-50/60">
                  <img
                    src={getViewUrl(offer.product?.image)}
                    alt={offer.product?.name}
                    className="w-16 h-16 rounded-lg object-cover border border-green-200"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        "/placeholder.jpg";
                    }}
                  />
                  <div>
                    <p className="font-semibold text-gray-800 text-base">
                      {offer.product?.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      Category:{" "}
                      <span className="font-medium text-green-700">
                        {offer.product?.categoryName}
                      </span>
                    </p>
                  </div>
                </div>

                <CardContent className="p-4">
                  <div className="text-sm text-gray-700 space-y-1 mb-4">
                    <p>
                      🎯 <strong>Min Cart:</strong> ₹{offer.minCartValue}
                    </p>
                    <p>
                      💰 <strong>Offer Price:</strong>{" "}
                      <span className="text-green-700 font-semibold">
                        ₹{offer.offerPrice}
                      </span>{" "}
                      (original ₹{offer.product?.price})
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={() =>
                        handleToggleActive(offer.id, !offer.active)
                      }
                      className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all duration-200 ${
                        offer.active
                          ? "bg-green-500 text-white hover:bg-green-600"
                          : "bg-gray-300 text-gray-800 hover:bg-gray-400"
                      }`}
                    >
                      {offer.active ? "Active" : "Inactive"}
                    </button>
                     {/* ✅ Delete Button */}
                  <button
                    onClick={() => handleDeleteOffer(offer.id)}
                    className="p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-md transition-all"
                    title="Delete Offer"
                  >
                    <Trash2 size={16} />
                  </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
