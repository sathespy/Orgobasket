import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // ✅ Add navigation hook
import axiosInstance from "@/Service/axiosInstance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Loader2, Wallet, ShoppingBag, Heart, MapPin, FileText, LogOut, ArrowLeft } from "lucide-react";

interface UserData {
  success: boolean;
  user: {
    id: number;
    name: string;
    email: string;
    phone: string;
    address: string;
    walletBalance: number;
  };
  walletBalance: number;
  orders: any[];
  wishlist: any[];
  addresses: any[];
  invoices: any[];
}

export default function AccountPage() {
  const [data, setData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate(); // ✅ navigation

  // ✅ Safely get userId from localStorage
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = storedUser?.id;

  useEffect(() => {
    if (!userId) {
      console.warn("⚠️ No userId found in localStorage. Please log in again.");
      setLoading(false);
      return;
    }

    axiosInstance
      .get(`/api/auth/userdata/${userId}`)
      .then((res) => setData(res.data))
      .catch((err) => console.error("Failed to fetch user data", err))
      .finally(() => setLoading(false));
  }, [userId]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login"); // redirect to login
  };

  const handleGoHome = () => {
    navigate("/"); // redirect to home
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-b from-green-50 to-white">
        <Loader2 className="animate-spin text-green-600 w-10 h-10" />
      </div>
    );

  // if (!data || !data.success)
  //   return (
  //     <div className="flex items-center justify-center h-screen text-gray-600">
  //       Failed to load user data. Please log in again.
  //     </div>
  //   );

  const { user, orders, wishlist, addresses, invoices, walletBalance } = data;

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white p-6 md:p-10">
      {/* ✅ Header Section */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex justify-between items-center mb-4">
          <Button
            onClick={handleGoHome}
            variant="outline"
            className="flex items-center gap-2 text-green-700 border-green-300 hover:bg-green-100"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Button>

          <Button
            onClick={handleLogout}
            variant="destructive"
            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white"
          >
            <LogOut className="w-4 h-4" /> Logout
          </Button>
        </div>

        <Card className="shadow-lg border-green-200">
          <CardContent className="flex flex-col md:flex-row justify-between items-center p-6">
            <div className="flex items-center space-x-4">
              <Avatar className="h-20 w-20 border-4 border-green-400">
                <AvatarImage src={`https://api.dicebear.com/8.x/initials/svg?seed=${user.name}`} />
                <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-2xl font-semibold text-green-800">{user.name}</h2>
                <p className="text-gray-500">{user.email || storedUser.emailOrPhone}</p>
                <p className="text-gray-600">{user.phone || storedUser.emailOrPhone}</p>
              </div>
            </div>
            <div className="flex items-center bg-green-100 px-6 py-3 rounded-xl mt-4 md:mt-0">
              <Wallet className="text-green-600 mr-2" />
              <p className="text-green-800 font-semibold text-lg">
                ₹ {walletBalance?.toFixed(2)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ✅ Tabs Section */}
      <div className="max-w-6xl mx-auto">
        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="grid grid-cols-2 md:grid-cols-5 gap-2 bg-green-100 p-2 rounded-lg mb-6">
            <TabsTrigger value="orders" className="data-[state=active]:bg-green-500 data-[state=active]:text-white">
              <ShoppingBag className="w-4 h-4 mr-2" /> Orders
            </TabsTrigger>
            <TabsTrigger value="wishlist" className="data-[state=active]:bg-green-500 data-[state=active]:text-white">
              <Heart className="w-4 h-4 mr-2" /> Wishlist
            </TabsTrigger>
            <TabsTrigger value="address" className="data-[state=active]:bg-green-500 data-[state=active]:text-white">
              <MapPin className="w-4 h-4 mr-2" /> Addresses
            </TabsTrigger>
            <TabsTrigger value="invoice" className="data-[state=active]:bg-green-500 data-[state=active]:text-white">
              <FileText className="w-4 h-4 mr-2" /> Invoices
            </TabsTrigger>
            <TabsTrigger value="profile" className="data-[state=active]:bg-green-500 data-[state=active]:text-white">
              Profile
            </TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders">
            {orders.length === 0 ? (
              <p className="text-center text-gray-500">No orders found.</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {orders.map((order: any, idx: number) => (
                  <Card key={idx} className="border-green-200 shadow-sm hover:shadow-md transition">
                    <CardHeader>
                      <CardTitle className="text-green-700">{order.productName}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-gray-700">
                      <p>Order ID: {order.orderId}</p>
                      <p>Quantity: {order.quantity}</p>
                      <p>Total: ₹{order.totalAmount}</p>
                      <p>Status: {order.status}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Wishlist Tab */}
          <TabsContent value="wishlist">
            {wishlist.length === 0 ? (
              <p className="text-center text-gray-500">Your wishlist is empty.</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {wishlist.map((item: any, idx: number) => (
                  <Card key={idx} className="border-green-200">
                    <CardHeader>
                      <CardTitle className="text-green-700">{item.productName}</CardTitle>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Address Tab */}
          <TabsContent value="address">
            {addresses.length === 0 ? (
              <p className="text-center text-gray-500">No addresses saved.</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {addresses.map((addr: any, idx: number) => (
                  <Card key={idx} className="border-green-200">
                    <CardContent className="p-4 text-gray-700">
                      <p>{addr.addressLine}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {addr.addressline},{addr.city}, {addr.state} - {addr.pincode}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Invoice Tab */}
          <TabsContent value="invoice">
            {invoices.length === 0 ? (
              <p className="text-center text-gray-500">No invoices available.</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {invoices.map((invoice: any, idx: number) => (
                  <Card key={idx} className="border-green-200">
                    <CardHeader>
                      <CardTitle className="text-green-700">
                        Invoice #{invoice.id}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-gray-700">
                      <p>Amount: ₹{invoice.amount}</p>
                      <p>Date: {invoice.date}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile">
  <Card className="border-green-200">
    <CardContent className="p-6">
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email || storedUser.emailOrPhone}</p>
      <p><strong>Phone:</strong> {user.phone || storedUser.emailOrPhone}</p>
      <p><strong>Addresses:</strong></p>
      {addresses.map((addr: any, idx: number) => (
        <p key={idx}>
          {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
        </p>
      ))}
    </CardContent>
  </Card>
</TabsContent>

       </Tabs>
      </div>
    </div>
  );
}
