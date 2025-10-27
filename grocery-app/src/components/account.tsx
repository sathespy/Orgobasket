import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/context/AuthContext";

export default function AccountPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth(); // ✅ Get current user and logout method
  const userId = user?.id;

  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState({});
  const [wallet, setWallet] = useState({});
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [addresses, setAddresses] = useState([]);

  // ✅ Fetch all user data dynamically
  const fetchData = async () => {
    if (!userId) return;

    setLoading(true);
    try {
      const endpoints = [
        { key: "profile", url: `/api/auth/profile/${userId}`, setter: setUserData },
        { key: "wallet", url: `/api/wallet/${userId}`, setter: setWallet },
        { key: "orders", url: `/api/orders/${userId}`, setter: setOrders },
        { key: "wishlist", url: `/api/wishlist/${userId}`, setter: setWishlist },
        { key: "subscription", url: `/api/subscription/${userId}`, setter: setSubscription },
        { key: "addresses", url: `/api/addresses/${userId}`, setter: setAddresses },
        { key: "invoices", url: `/api/invoices/${userId}`, setter: setInvoices },
      ];

      for (const { url, setter } of endpoints) {
        const res = await fetch(`http://localhost:8181${url}`);
        const data = await res.json();
        setter(data.success ? data.data : data); // Flexible backend support
      }
    } catch (err) {
      console.error("Error fetching user data:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Re-fetch whenever user changes
  useEffect(() => {
    if (userId) fetchData();
  }, [userId]);

  // ✅ Profile Update
  const handleEditProfile = async () => {
    const updatedName = prompt("Enter new name:", userData.name || "");
    if (!updatedName || !userId) return;

    try {
      const res = await fetch(`http://localhost:8181/api/auth/profile/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...userData, name: updatedName }),
      });
      const data = await res.json();
      if (data.success) {
        setUserData(data.data);
        alert("Profile updated successfully!");
      }
    } catch (err) {
      console.error("Error updating profile:", err);
    }
  };

  // ✅ Add Address
  const handleAddAddress = async () => {
    const type = prompt("Address type (Home/Office):");
    const details = prompt("Enter address details:");
    if (!type || !details || !userId) return;

    try {
      const res = await fetch(`http://localhost:8181/api/addresses/${userId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, details }),
      });
      const data = await res.json();
      if (data.success) {
        setAddresses((prev) => [...prev, data.data]);
        alert("Address added successfully!");
      }
    } catch (err) {
      console.error("Error adding address:", err);
    }
  };

  // ✅ Delete Address
  const handleDeleteAddress = async (id: number) => {
    if (!window.confirm("Delete this address?")) return;

    try {
      const res = await fetch(`http://localhost:8181/api/addresses/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setAddresses((prev) => prev.filter((addr) => addr.id !== id));
      }
    } catch (err) {
      console.error("Error deleting address:", err);
    }
  };

  // ✅ Logout
  const handleLogout = () => {
    logout();
    navigate("/"); // redirect to homepage
  };

  if (loading) return <p className="text-center mt-10">Loading your account...</p>;
  if (!userId) return <p className="text-center mt-10">Please log in to view your account.</p>;

  return (
    <div className="container mx-auto p-6">
      {/* Profile Section */}
      <Card className="mb-6 shadow-md">
        <CardContent className="flex items-center gap-4 p-6">
          <Avatar className="h-16 w-16">
            <AvatarImage src={userData.profileImage || ""} />
            <AvatarFallback>{userData.name?.charAt(0) || "U"}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-xl font-semibold">{userData.name}</h2>
            <p className="text-gray-500">{userData.email}</p>
            <p className="text-gray-500">{userData.phone}</p>
          </div>
          <div className="ml-auto flex gap-3">
            <Button onClick={handleEditProfile}>Edit Profile</Button>
            <Button variant="destructive" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="wallet" className="w-full">
        <TabsList className="flex flex-wrap justify-start gap-2">
          <TabsTrigger value="wallet">Wallet</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="wishlist">Wishlist</TabsTrigger>
          <TabsTrigger value="subscription">Subscription</TabsTrigger>
          <TabsTrigger value="addresses">Addresses</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
        </TabsList>

        {/* Wallet */}
        <TabsContent value="wallet">
          <Card className="mt-4 p-6 shadow-md">
            <h3 className="text-lg font-semibold mb-2">Wallet Balance</h3>
            <p className="text-2xl font-bold">₹{wallet.balance || 0}</p>
          </Card>
        </TabsContent>

        {/* Orders */}
        <TabsContent value="orders">
          <div className="grid gap-4 mt-4">
            {orders.length ? (
              orders.map((order) => (
                <Card key={order.id} className="p-4 shadow">
                  <p><strong>Order ID:</strong> {order.id}</p>
                  <p><strong>Status:</strong> {order.status}</p>
                  <p><strong>Total:</strong> ₹{order.total}</p>
                </Card>
              ))
            ) : (
              <p>No orders found.</p>
            )}
          </div>
        </TabsContent>

        {/* Wishlist */}
        <TabsContent value="wishlist">
          <div className="grid gap-4 mt-4">
            {wishlist.length ? (
              wishlist.map((item) => (
                <Card key={item.id} className="p-4 shadow">
                  <p>{item.productName}</p>
                </Card>
              ))
            ) : (
              <p>No items in wishlist.</p>
            )}
          </div>
        </TabsContent>

        {/* Subscription */}
        <TabsContent value="subscription">
          <Card className="mt-4 p-6 shadow-md">
            {subscription ? (
              <>
                <p><strong>Plan:</strong> {subscription.plan}</p>
                <p><strong>Status:</strong> {subscription.status}</p>
              </>
            ) : (
              <p>No active subscription.</p>
            )}
          </Card>
        </TabsContent>

        {/* Addresses */}
        <TabsContent value="addresses">
          <div className="flex justify-between items-center mt-4">
            <h3 className="text-lg font-semibold">Your Addresses</h3>
            <Button onClick={handleAddAddress}>Add Address</Button>
          </div>
          <div className="grid gap-4 mt-4">
            {addresses.length ? (
              addresses.map((addr) => (
                <Card key={addr.id} className="p-4 shadow flex justify-between">
                  <div>
                    <p className="font-semibold">{addr.type}</p>
                    <p>{addr.details}</p>
                  </div>
                  <Button variant="destructive" onClick={() => handleDeleteAddress(addr.id)}>
                    Delete
                  </Button>
                </Card>
              ))
            ) : (
              <p>No addresses saved.</p>
            )}
          </div>
        </TabsContent>

        {/* Invoices */}
        <TabsContent value="invoices">
          <div className="grid gap-4 mt-4">
            {invoices.length ? (
              invoices.map((inv) => (
                <Card key={inv.id} className="p-4 shadow">
                  <p><strong>Invoice ID:</strong> {inv.id}</p>
                  <p><strong>Amount:</strong> ₹{inv.amount}</p>
                </Card>
              ))
            ) : (
              <p>No invoices found.</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
