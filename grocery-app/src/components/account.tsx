import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "@/Service/axiosInstance";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Wallet,
  ShoppingBag,
  Heart,
  MapPin,
  FileText,
  LogOut,
  ArrowLeft,
  Edit3,
  Plus,
  Trash2,
  Save,
  X,
  Lock,
} from "lucide-react";
import Swal from "sweetalert2";

interface Address {
  id?: number;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export default function AccountPage() {
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [addingAddress, setAddingAddress] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editedUser, setEditedUser] = useState<any>({});

  const navigate = useNavigate();
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = storedUser?.id;

  useEffect(() => {
    if (!userId) {
      navigate("/");
      return;
    }
    fetchProfile();
    fetchExtraData();
  }, [userId]);

  // ✅ Fetch profile
// ✅ Fetch full user details (like name, email, phone, wallet, etc.)
const fetchProfile = async () => {
  try {
    const res = await axiosInstance.get(`/api/auth/userdata/${userId}`);
    const userData = res.data.user || res.data.data?.user || res.data;

    setUser(userData);
    setEditedUser(userData);
    setWalletBalance(
      res.data.walletBalance || userData.walletBalance || 0
    );
  } catch (err) {
    console.error("❌ Error fetching user details", err);
  } finally {
    setLoading(false);
  }
};

  // ✅ Fetch wishlist, invoices, addresses, orders
  const fetchExtraData = async () => {
    try {
      const [wishlistRes, invoiceRes, addressRes, orderRes] = await Promise.all([
        axiosInstance.get(`/api/user/${userId}/wishlist`),
        axiosInstance.get(`/api/user/${userId}/invoices`),
        axiosInstance.get(`/api/user/${userId}/addresses`),
        axiosInstance.get(`/api/user/${userId}/orders`),
      ]);
      setWishlist(wishlistRes.data || []);
      setInvoices(invoiceRes.data || []);
      setAddresses(addressRes.data || []);
      setOrders(orderRes.data || []);
    } catch (err) {
      console.error("Error fetching user data", err);
    }
  };

  // ✅ Logout
  const handleLogout = () => {
    Swal.fire({
      icon: "success",
      title: "Logged out",
      text: "Redirecting to homepage...",
      timer: 2000,
      showConfirmButton: false,
    });
    setTimeout(() => {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      window.location.href = "/";
    }, 1800);
  };

  // ✅ Save or update address
  const handleSaveAddress = async () => {
    try {
      await axiosInstance.put(`/api/user/${userId}/address`, editingAddress);
      Swal.fire("Saved!", "Address updated successfully", "success");
      setEditingAddress(null);
      setAddingAddress(false);
      fetchExtraData();
    } catch {
      Swal.fire("Error!", "Failed to save address", "error");
    }
  };

  // ✅ Delete address
  const handleDeleteAddress = async (addressId: number) => {
    Swal.fire({
      title: "Delete Address?",
      text: "Are you sure you want to remove this address?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
    }).then(async (res) => {
      if (res.isConfirmed) {
        try {
          await axiosInstance.delete(`/api/user/${userId}/address/${addressId}`);
          Swal.fire("Deleted!", "Address removed.", "success");
          fetchExtraData();
        } catch {
          Swal.fire("Error!", "Couldn't delete address.", "error");
        }
      }
    });
  };

  // ✅ Update wallet balance
  const handleAddWallet = async () => {
    const { value: amount } = await Swal.fire({
      title: "Add Money to Wallet",
      input: "number",
      inputPlaceholder: "Enter amount",
      showCancelButton: true,
    });
    if (!amount) return;
    try {
      const res = await axiosInstance.put(`/api/auth/wallet/${userId}/add?amount=${amount}`);
      Swal.fire("Success!", "Wallet updated successfully!", "success");
      setWalletBalance(res.data.walletBalance || walletBalance + parseFloat(amount));
    } catch {
      Swal.fire("Error!", "Failed to update wallet", "error");
    }
  };

  // ✅ Update user profile (name, phone, etc.)
  const handleUpdateProfile = async () => {
    try {
      await axiosInstance.put(`/api/auth/profile/${userId}`, editedUser);
      Swal.fire("Updated!", "Profile updated successfully", "success");
      setIsEditingProfile(false);
      fetchProfile();
    } catch {
      Swal.fire("Error!", "Failed to update profile", "error");
    }
  };

  // ✅ Change password
  const handlePasswordChange = async () => {
    const { value: formValues } = await Swal.fire({
      title: "Change Password",
      html: `
        <input type="password" id="old" class="swal2-input" placeholder="Old Password">
        <input type="password" id="new" class="swal2-input" placeholder="New Password">
      `,
      focusConfirm: false,
      preConfirm: () => {
        const oldPass = (document.getElementById("old") as HTMLInputElement).value;
        const newPass = (document.getElementById("new") as HTMLInputElement).value;
        return { oldPass, newPass };
      },
    });

    if (!formValues?.newPass) return;

    try {
      await axiosInstance.put(`/api/auth/password/${userId}`, {
        oldPassword: formValues.oldPass,
        newPassword: formValues.newPass,
      });
      Swal.fire("Updated!", "Password changed successfully", "success");
    } catch {
      Swal.fire("Error", "Failed to change password", "error");
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen text-green-600">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white p-6 md:p-10">
      {/* Header */}
      <div className="max-w-6xl mx-auto flex justify-between mb-6">
        <Button
          onClick={() => navigate("/")}
          variant="outline"
          className="flex items-center gap-2 border-green-400 text-green-600"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <Button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-1"
        >
          <LogOut className="w-4 h-4" /> Logout
        </Button>
      </div>

      {/* Profile Card */}
      <Card className="max-w-6xl mx-auto mb-8 border-green-200 shadow-md">
        <CardHeader>
          <CardTitle className="text-green-700 text-xl">
            Welcome, {user?.name}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isEditingProfile ? (
            <div className="space-y-3">
              <input
                className="border p-2 w-full rounded"
                value={editedUser.name || ""}
                onChange={(e) => setEditedUser({ ...editedUser, name: e.target.value })}
                placeholder="Full Name"
              />
              <input
                className="border p-2 w-full rounded"
                value={editedUser.email || ""}
                onChange={(e) => setEditedUser({ ...editedUser, email: e.target.value })}
                placeholder="Email"
              />
              <input
                className="border p-2 w-full rounded"
                value={editedUser.phone || ""}
                onChange={(e) => setEditedUser({ ...editedUser, phone: e.target.value })}
                placeholder="Phone"
              />
              <div className="flex gap-2">
                <Button className="bg-green-500 text-white" onClick={handleUpdateProfile}>
                  <Save className="w-4 h-4 mr-1" /> Save
                </Button>
                <Button variant="outline" onClick={() => setIsEditingProfile(false)}>
                  <X className="w-4 h-4 mr-1" /> Cancel
                </Button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-gray-600">Email: {user?.email}</p>
              <p className="text-gray-600">Phone: {user?.phone}</p>
              <div className="flex justify-between mt-3 items-center">
                <span className="font-semibold text-green-700 flex items-center gap-2">
                  <Wallet className="w-5 h-5" /> ₹ {walletBalance.toFixed(2)}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsEditingProfile(true)}
                    className="border-blue-400 text-blue-600 flex items-center gap-1"
                  >
                    <Edit3 className="w-4 h-4" /> Edit Profile
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleAddWallet}
                    className="border-green-400 text-green-700 flex items-center gap-1"
                  >
                    <Wallet className="w-4 h-4" /> Add Balance
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handlePasswordChange}
                    className="border-green-400 text-green-700 flex items-center gap-1"
                  >
                    <Lock className="w-4 h-4" /> Change Password
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Tabs Section */}
      <div className="max-w-6xl mx-auto">
        <Tabs defaultValue="wishlist">
          <TabsList className="grid grid-cols-4 bg-green-100 p-2 rounded-lg mb-6">
            <TabsTrigger value="wishlist">
              <Heart className="w-4 h-4 mr-2" /> Wishlist
            </TabsTrigger>
            <TabsTrigger value="invoices">
              <FileText className="w-4 h-4 mr-2" /> Invoices
            </TabsTrigger>
            <TabsTrigger value="address">
              <MapPin className="w-4 h-4 mr-2" /> Addresses
            </TabsTrigger>
            <TabsTrigger value="orders">
              <ShoppingBag className="w-4 h-4 mr-2" /> Orders
            </TabsTrigger>
          </TabsList>

          {/* Wishlist Tab */}
          <TabsContent value="wishlist">
            <Card className="border-green-200">
              <CardHeader><CardTitle>Your Wishlist</CardTitle></CardHeader>
              <CardContent>
                {wishlist.length === 0 ? (
                  <p>No wishlist items yet.</p>
                ) : (
                  <div className="grid md:grid-cols-3 gap-4">
                    {wishlist.map((item, idx) => (
                      <div key={idx} className="p-4 border rounded-lg bg-white shadow-sm">
                        <img src={item.imageUrl} className="w-full h-32 object-cover rounded mb-2" />
                        <h3 className="font-semibold text-green-700">{item.productName}</h3>
                        <p className="text-sm text-gray-600">₹{item.price.toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Invoices Tab */}
          <TabsContent value="invoices">
            <Card className="border-green-200">
              <CardHeader><CardTitle>Your Invoices</CardTitle></CardHeader>
              <CardContent>
                {invoices.length === 0 ? (
                  <p>No invoices yet.</p>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {invoices.map((inv, idx) => (
                      <div key={idx} className="p-4 border rounded-lg bg-white shadow-sm">
                        <p className="font-semibold text-green-700">Invoice #{inv.id}</p>
                        <p>Total: ₹{inv.totalAmount}</p>
                        <p className="text-sm text-gray-600">
                          Date: {new Date(inv.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Address Tab */}
          <TabsContent value="address">
            <Card className="border-green-200">
              <CardHeader className="flex justify-between items-center">
                <CardTitle>Your Addresses</CardTitle>
                {!addingAddress && (
                  <Button
                    className="bg-green-500 hover:bg-green-600 text-white"
                    onClick={() => {
                      setAddingAddress(true);
                      setEditingAddress({ addressLine: "", city: "", state: "", pincode: "" });
                    }}
                  >
                    <Plus className="w-4 h-4 mr-1" /> Add
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {(addingAddress || editingAddress) && (
                  <div className="p-4 border rounded-lg bg-green-50 mb-4">
                    <input
                      className="border p-2 w-full rounded mb-2"
                      placeholder="Address Line"
                      value={editingAddress?.addressLine || ""}
                      onChange={(e) =>
                        setEditingAddress({ ...editingAddress!, addressLine: e.target.value })
                      }
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        className="border p-2 rounded"
                        placeholder="City"
                        value={editingAddress?.city || ""}
                        onChange={(e) =>
                          setEditingAddress({ ...editingAddress!, city: e.target.value })
                        }
                      />
                      <input
                        className="border p-2 rounded"
                        placeholder="State"
                        value={editingAddress?.state || ""}
                        onChange={(e) =>
                          setEditingAddress({ ...editingAddress!, state: e.target.value })
                        }
                      />
                      <input
                        className="border p-2 rounded"
                        placeholder="Pincode"
                        value={editingAddress?.pincode || ""}
                        onChange={(e) =>
                          setEditingAddress({ ...editingAddress!, pincode: e.target.value })
                        }
                      />
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button className="bg-green-500 text-white" onClick={handleSaveAddress}>
                        <Save className="w-4 h-4 mr-1" /> Save
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setEditingAddress(null);
                          setAddingAddress(false);
                        }}
                      >
                        <X className="w-4 h-4 mr-1" /> Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {addresses.map((addr, idx) => (
                  <div
                    key={idx}
                    className="p-4 mb-2 border rounded-lg bg-gray-50 flex justify-between items-start"
                  >
                    <div>
                      <p>{addr.addressLine}</p>
                      <p>
                        {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => setEditingAddress(addr)}
                        className="bg-blue-500 hover:bg-blue-600 text-white"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteAddress(addr.id!)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <Card className="border-green-200">
              <CardHeader><CardTitle>Your Orders</CardTitle></CardHeader>
              <CardContent>
                {orders.length === 0 ? (
                  <p>No orders yet.</p>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {orders.map((order, idx) => (
                      <div key={idx} className="p-4 border rounded-lg bg-white shadow-sm">
                        <p className="font-semibold text-green-700">Order #{order.id}</p>
                        <p>Status: {order.status}</p>
                        <p>Total: ₹{order.totalAmount}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
