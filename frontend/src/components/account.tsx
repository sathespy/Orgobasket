import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useReactToPrint } from "react-to-print";
import axiosInstance from "@/Service/axiosInstance";
import ChatSupport from "../components/ChatSupport";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Eye } from "lucide-react";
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
  Download,
  Package,
} from "lucide-react";
import Swal from "sweetalert2";

declare global {
  interface Window {
    Razorpay: any;
  }
}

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
  const printRef = useRef(null);
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);

  const navigate = useNavigate();
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = storedUser?.id?.userId;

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
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  // ✅ Fetch wishlist, invoices, addresses, orders
  const fetchExtraData = async () => {
    try {
      const [wishlistRes, addressRes, orderRes] = await Promise.all([
        axiosInstance.get(`/api/user/${userId}/wishlist`),
        axiosInstance.get(`/api/user/${userId}/addresses`),
        axiosInstance.get(`/api/user/${userId}/orders`),
      ]);
      setWishlist(wishlistRes.data || []);
      setAddresses(addressRes.data || []);
      const allOrders = orderRes.data || [];
      setOrders(allOrders);
      // ✅ Filter orders with "PAID" status to create invoices
      const paidInvoices = allOrders.filter((order: any) => order.paymentStatus === "PAID");
      setInvoices(paidInvoices);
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
// ✅ Add Money to Wallet using Razorpay
const handleAddWallet = async () => {
  const { value: amount } = await Swal.fire({
    title: "Add Money to Wallet",
    input: "number",
    inputPlaceholder: "Enter amount in ₹",
    inputAttributes: {
      min: "1",
      step: "1",
    },
    showCancelButton: true,
    confirmButtonText: "Proceed to Pay",
    confirmButtonColor: "#16a34a",
  });

  if (!amount || Number(amount) <= 0) return;

  try {
    // ✅ Step 1: Create Razorpay order from backend
    const { data: razorpayOrder } = await axiosInstance.post(
      `http://localhost:50013/backend/api/payment/razorpay-order?amount=${amount}`
    );

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_RDVjVVK8kGrJzO",
      amount: razorpayOrder.amount, // in paise
      currency: razorpayOrder.currency,
      name: "Orgo Basket Wallet",
      description: `Add ₹${amount} to your wallet`,
      order_id: razorpayOrder.id,

      handler: async function (response) {
        // ✅ Step 2: Verify payment & update wallet on backend
        try {
          const verificationPayload = {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            amount: Number(amount),
            userId: userId,
          };

          const verificationResponse = await axiosInstance.post(
            `http://localhost:50013/backend/api/payment/wallet/add`,
            verificationPayload
          );

          if (verificationResponse.data.success) {
            Swal.fire({
              icon: "success",
              title: "Wallet Updated!",
              text: `₹${amount} added successfully to your wallet.`,
              confirmButtonColor: "#16a34a",
            });
            setWalletBalance(verificationResponse.data.newBalance);
          } else {
            Swal.fire({
              icon: "error",
              title: "Payment Verification Failed",
              text: verificationResponse.data.message || "Could not verify payment.",
              confirmButtonColor: "#ef4444",
            });
          }
        } catch (verifyError) {
          console.error("Wallet update error:", verifyError);
          Swal.fire({
            icon: "error",
            title: "Error",
            text: "Failed to update wallet after payment.",
            confirmButtonColor: "#ef4444",
          });
        }
      },

      prefill: {
        name: user?.name || "",
        email: user?.email || "",
        contact: user?.phone || "",
      },
      theme: { color: "#16a34a" },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();

    // ✅ Optional: Handle user manually closing Razorpay popup
    razorpay.on("payment.failed", function (response) {
      Swal.fire({
        icon: "error",
        title: "Payment Failed",
        text: response.error?.description || "Your payment was not completed.",
        confirmButtonColor: "#ef4444",
      });
    });
  } catch (error) {
    console.error("Razorpay Error:", error);
    Swal.fire({
      icon: "error",
      title: "Payment Error",
      text: "Could not initiate payment. Please try again.",
      confirmButtonColor: "#ef4444",
    });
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

  const handlePrint = useReactToPrint({
    // @ts-ignore
    content: () => printRef.current,
    documentTitle: `Order-Invoice-${selectedOrder?.orderId || selectedOrder?.id}`,
  });

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen text-green-600">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white p-6 md:p-10">
      {/* Header */}
      <div className="max-w-6xl mx-auto flex justify-between mb-6 hover:text-green-700">
        <Button
          onClick={() => navigate("/")}
          variant="outline"
          className="flex items-center gap-2 border-green-400 text-green-600 "
        >
          <ArrowLeft className="w-4 h-4 mr-1 " />Back to OrgoBasket
        </Button>
        <Button
          onClick={handleLogout}
          className="bg-red-500  text-white flex items-center gap-1"
        >
          <LogOut className="w-4 h-4" /> Logout
        </Button>
      </div>

      {/* Profile Card */}
      <Card className="max-w-6xl mx-auto mb-8 border-green-200 shadow-md">
        <CardHeader>
          <CardTitle className="text-green-700 text-xl">
            Welcome back, {user?.name} 🌱
          </CardTitle>
          <p className="text-gray-700 text-sm mt-1 italic">
            Your OrgoBasket account — organic lifestyle made easy.
          </p>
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
              <p className="text-gray-700 mb-1">📧 {user?.email}</p>
              <p className="text-gray-700 mb-1">📞 {user?.phone}</p>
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
{/* ============================ Dashboard Tabs Section ============================ */}
<div className="max-w-6xl mx-auto">
  <Tabs defaultValue="invoices">
    {/* ---------------- Tabs Header ---------------- */}
    <TabsList className="grid grid-cols-3 bg-green-100 p-2 rounded-lg mb-6">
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

    {/* ============================ Invoices Tab ============================ */}
    <TabsContent value="invoices">
      <Card className="border-green-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-green-800 font-semibold">Your Invoices</CardTitle>
        </CardHeader>

        <CardContent>
          {invoices.length === 0 ? (
            <p className="text-gray-500 text-sm">No invoices yet.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {invoices.map((inv, idx) => (
                <div
                  key={idx}
                  className="p-4 border rounded-lg bg-white shadow-sm flex justify-between items-center hover:shadow-md transition-all"
                >
                  <div>
                    <p className="font-semibold text-green-700">
                      Invoice #{inv.orderId || inv.id}
                    </p>
                    <p>Total: ₹{inv.totalAmount}</p>
                    <p className="text-sm text-gray-600">
                      Date: {new Date(inv.orderDate).toLocaleDateString()}
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                     onClick={() => setSelectedInvoice(inv)} 
                    className="flex items-center gap-1 border-green-300 text-green-700 hover:bg-green-100 hover:text-green-800 transition-all"
                  >
                    <Eye className="w-4 h-4" /> View
                  </Button>
                </div>
              ))}
            </div>
          )}

        </CardContent>
        {selectedInvoice && (
  <Dialog open={!!selectedInvoice} onOpenChange={() => setSelectedInvoice(null)}>
    <DialogContent className="max-w-lg max-h-[85vh] overflow-hidden rounded-2xl bg-gradient-to-b from-white to-green-50 border border-green-100 shadow-2xl">
      <DialogHeader>
        <DialogTitle className="text-green-700 text-xl font-bold flex items-center gap-2">
          <FileText className="w-5 h-5 text-green-600" /> Invoice Details
        </DialogTitle>
        <DialogDescription className="text-gray-600">
          Summary of your invoice.
        </DialogDescription>
      </DialogHeader>

      <div ref={printRef} className="mt-4 pr-2 overflow-y-auto max-h-[60vh] p-4 space-y-4 text-sm text-gray-700">
        <p><strong>Invoice ID:</strong> {selectedInvoice.orderId || selectedInvoice.id}</p>
        <p><strong>Date:</strong> {new Date(selectedInvoice.orderDate).toLocaleString()}</p>
        <p><strong>Total:</strong> ₹{selectedInvoice.totalAmount}</p>
        <p><strong>Status:</strong> {selectedInvoice.paymentStatus}</p>
      </div>
    </DialogContent>
  </Dialog>
)}

      </Card>
    </TabsContent>

    {/* ============================ Address Tab ============================ */}
    <TabsContent value="address">
      <Card className="border-green-200 shadow-sm">
        <CardHeader className="flex justify-between items-center">
          <CardTitle className="text-green-800 font-semibold">Your Addresses</CardTitle>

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
              {/* Address Form */}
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

          {/* Saved Addresses */}
          {addresses.map((addr, idx) => (
            <div
              key={idx}
              className="p-4 mb-2 border rounded-lg bg-gray-50 flex justify-between items-start hover:bg-gray-100 transition-all"
            >
              <div>
                <p className="font-medium text-gray-800">{addr.addressLine}</p>
                <p className="text-gray-600 text-sm">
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

    {/* ============================ Orders Tab ============================ */}
    <TabsContent value="orders">
      <Card className="border border-green-200 shadow-lg rounded-2xl bg-gradient-to-br from-green-50 via-white to-green-50">
        <CardHeader className="border-b border-green-100 pb-3">
          <CardTitle className="text-2xl font-bold text-green-800 flex items-center gap-2">
            <Package className="w-6 h-6 text-green-600" />
            Your Orders
          </CardTitle>
        </CardHeader>

        <CardContent className="pt-4">
          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-gray-500 py-16">
              <Package className="w-12 h-12 mb-4 text-gray-400" />
              <p className="text-base font-medium">You haven’t placed any orders yet.</p>
              <p className="text-sm text-gray-400 mt-1">Start shopping to see them here!</p>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order, idx) => {
                const statusStyles =
                  order.paymentStatus === "PAID"
                    ? "bg-green-100 text-green-700 border-green-200"
                    : order.paymentStatus === "FAILED"
                    ? "bg-red-100 text-red-700 border-red-200"
                    : "bg-yellow-100 text-yellow-700 border-yellow-200";

                return (
                  <div
                    key={idx}
                    className="relative border border-green-100 rounded-xl bg-white shadow-sm hover:shadow-md transition-all duration-200 p-5 group overflow-hidden"
                  >
                    {/* Accent Bar */}
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-green-500 to-green-400 rounded-l-xl" />

                    <div className="flex justify-between items-center mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">
                          Order #{order.orderId || order.id}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(order.orderDate).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs px-3 py-1 rounded-full border font-medium ${statusStyles}`}
                        >
                          {order.paymentStatus || "Pending"}
                        </span>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedOrder(order)}
                          className="flex items-center gap-1 border-green-300 text-green-700 hover:bg-green-100 hover:text-green-800 transition-all"
                        >
                          <Eye className="w-4 h-4" /> View
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            localStorage.setItem("userId", order.user?.id);
                            localStorage.setItem("orderId", order.orderId);
                            window.dispatchEvent(new Event("open-chat"));
                          }}
                          className="flex items-center gap-1 border-green-300 text-green-700 hover:bg-green-100 hover:text-green-800 transition-all"
                        >
                          💬 Chat Support
                        </Button>
                      </div>
                    </div>

                    <div className="text-sm text-gray-700 space-y-1">
                      <p>
                        <span className="font-medium text-gray-800">Total Amount:</span>{" "}
                        <span className="text-green-700 font-semibold">
                          ₹{order.totalAmount}
                        </span>
                      </p>
                      <p>
                        <span className="font-medium text-gray-800">Payment Method:</span>{" "}
                        {order.paymentMethod}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
      
            {/* 🌿 Improved Scrollable Dialog */}
            {selectedOrder && (
              <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
                <DialogContent className="max-w-lg max-h-[85vh] overflow-hidden rounded-2xl bg-gradient-to-b from-white to-green-50 border border-green-100 shadow-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-green-700 text-xl font-bold flex items-center gap-2">
                      <Package className="w-5 h-5 text-green-600" /> Order Details
                    </DialogTitle>
                    <DialogDescription className="text-gray-600">
                      Full summary of your order.
                    </DialogDescription>
                  </DialogHeader>

                  {/* ✅ Scrollable content area */}
                  {/* <div className="mt-4 pr-2 overflow-y-auto max-h-[60vh] custom-scroll space-y-5 text-sm text-gray-700" ref={printRef}> */}
                  <div ref={printRef} className="mt-4 pr-2 overflow-y-auto max-h-[60vh] custom-scroll space-y-5 text-sm text-gray-700 p-4">
                    {/* Order Info */}
                    <div className="bg-green-50 p-4 rounded-xl border border-green-100 shadow-sm">
                      <p><span className="font-medium">Order ID:</span> {selectedOrder.orderId || selectedOrder.id}</p>
                      <p><span className="font-medium">Date:</span> {new Date(selectedOrder.orderDate).toLocaleString()}</p>
                      <p><span className="font-medium">Payment Method:</span> {selectedOrder.paymentMethod}</p>
                      <p><span className="font-medium">Payment Status:</span> {selectedOrder.paymentStatus}</p>
                      <p><span className="font-medium">Total Amount:</span> ₹{selectedOrder.totalAmount}</p>
                    </div>

                    {/* Customer Info */}
                    <div>
                      <h4 className="font-semibold text-gray-800 border-b pb-1 mb-2">
                        Customer Info
                      </h4>
                      <p>{selectedOrder.customerName}</p>
                      <p>{selectedOrder.customerEmail}</p>
                      <p>{selectedOrder.customerPhone}</p>
                    </div>

                    {/* Address */}
                    <div>
                      <h4 className="font-semibold text-gray-800 border-b pb-1 mb-2">
                        Shipping Address
                      </h4>
                      <p>{selectedOrder.address}</p>
                      <p>{selectedOrder.city} - {selectedOrder.zipCode}</p>
                      <p className="text-sm text-gray-500">Label: {selectedOrder.locationLabel}</p>
                    </div>

                    {/* Items */}
                    <div>
                      <h4 className="font-semibold text-gray-800 border-b pb-1 mb-2">
                        Items Ordered
                      </h4>
                      <ul className="list-disc ml-5 space-y-1">
                        {selectedOrder.items?.length ? (
                          selectedOrder.items.map((item: any, i: number) => (
                            <li key={i}>
                              {item.name} — ₹{item.price} × {item.stockQuantity ?? 1}
                            </li>
                          ))
                        ) : (
                          <li className="text-gray-500">No items data available</li>
                        )}
                      </ul>
                    </div>

                    {/* Support */}
                    <div className="pt-4 border-t border-green-100 text-center">
                      <p className="text-gray-500 text-sm">💬 Need help?</p>
                      <p className="text-green-700 font-medium mt-1">✉️ orgobasket@gmail.com</p>
                      <p className="text-green-700 font-medium">☎️ +91 89763 88893</p>
                    </div>
                  </div>
                  <div className="pt-4 flex justify-end">
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </TabsContent>
        </Tabs>
        <ChatSupport />
      </div>
      </div>
  );
}