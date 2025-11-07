// @ts-nocheck
"use client";
import { useEffect, useState } from "react";
import axiosInstance from "@/Service/axiosInstance";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Edit,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Coins,
  Plus,
  Minus,
} from "lucide-react";
import Swal from "sweetalert2";

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  joinDate?: string;
  totalOrders?: number;
  totalSpent?: number;
  lastOrderDate?: string;
  walletBalance?: number;
  isActive?: boolean;
}

const CustomerManagement = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [coinDialogOpen, setCoinDialogOpen] = useState(false);
  const [selectedCustomerForCoins, setSelectedCustomerForCoins] =
    useState<Customer | null>(null);
  const [coinAmount, setCoinAmount] = useState("");
  const [coinAction, setCoinAction] = useState<"add" | "deduct">("add");
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await axiosInstance.get("/api/user/all");
      const sortedData = [...res.data].sort((a, b) => a.id - b.id);

      // 🔁 Fetch addresses for each user
      const usersWithAddresses = await Promise.all(
        sortedData.map(async (user) => {
          try {
            const addressRes = await axiosInstance.get(
              `/api/user/${user.id}/addresses`
            );
            const ordersRes = await axiosInstance.get(
              `/api/user/${user.id}/orders`
            );

            const orders = ordersRes.data || [];

            // Calculate total spent
            const totalSpent = orders.reduce(
              (sum, order) => sum + (order.amountPaid || 0),
              0
            );

            return {
              ...user,
              addresses: addressRes.data,
              // totalOrders : ordersRes.data?.length || 0,
              totalOrders: orders.length,
              totalSpent: totalSpent,
            };
          } catch (err) {
            console.error(`Error fetching addresses for user ${user.id}`, err);
            return { ...user, addresses: [] }; // fallback
          }
        })
      );

      setCustomers(usersWithAddresses);
    } catch (err) {
      console.error("Error fetching customers:", err);
      Swal.fire("Error", "Failed to load customers", "error");
    }
  };

  const handleBlockToggle = async (customer) => {
    try {
      const action = customer.active ? "block" : "unblock";
      const url = `/api/user/${action}/${customer.id}`;
      const res = await axiosInstance.put(url);

      Swal.fire({
        icon: "success",
        title: res.data,
        timer: 1500,
        showConfirmButton: false,
      });
      fetchCustomers();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Something went wrong!",
        text: err.message,
      });
    }
  };

  const fetchAddressesByUser = async (userId: number) => {
    try {
      const res = await axiosInstance.get(`/api/user/${userId}/addresses`);
      console.log(res.data);
      setAddresses(res.data);
    } catch (err) {
      console.error("Error fetching addresses:", err);
    }
  };

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone?.includes(searchTerm)
  );

  // 🟢 Add or Update Customer
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCustomer) {
        // 🟡 Updated API call — matches backend endpoint
        await axiosInstance.put(`/api/user/update/${editingCustomer.id}`, {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
        });

        Swal.fire("Updated!", "Customer updated successfully!", "success");
      } else {
        // 🟢 Register new user
        await axiosInstance.post(`/api/auth/register`, {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: "123456",
          confirmPassword: "123456",
        });

        Swal.fire("Created!", "New customer added successfully!", "success");
      }

      // 🔄 Refresh data + reset form
      fetchCustomers();
      resetForm();
    } catch (err) {
      console.error("❌ Error during customer save:", err);
      Swal.fire("Error", "Operation failed!", "error");
    }
  };

  // ✏️ When editing an existing customer
  // const handleEdit = (customer: Customer) => {
  //   setEditingCustomer(customer)
  //   setFormData({
  //     name: customer.name || "",
  //     email: customer.email || "",
  //     phone: customer.phone || "",
  //     address: customer.address || "",
  //   })
  //   setIsDialogOpen(true)
  // }

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address || "",
    });
    fetchAddressesByUser(customer.id);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      console.log("deleted user id", id);
      await axiosInstance.delete(`/api/user/${id}`);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      Swal.fire("Deleted!", "Customer has been removed.", "success");
    } catch (err) {
      Swal.fire("Error", "Failed to delete customer", "error");
    }
  };

  const resetForm = () => {
    setFormData({ name: "", email: "", phone: "", address: "" });
    setEditingCustomer(null);
    setIsDialogOpen(false);
  };

  // 🟢 Manage Wallet Coins
  const handleCoinAction = (customer: Customer) => {
    setSelectedCustomerForCoins(customer);
    setCoinAmount("");
    setCoinAction("add");
    setCoinDialogOpen(true);
  };

  const processCoinTransaction = async () => {
    if (!selectedCustomerForCoins || !coinAmount) return;
    const amount = parseFloat(coinAmount);
    if (amount <= 0) return;

    try {
      // Compute signed amount based on action
      const signedAmount = coinAction === "add" ? amount : -amount;

      // Send a single request with correct amount param
      const url = `/api/user/${selectedCustomerForCoins.id}/wallet`;
      await axiosInstance.put(url, null, { params: { amount: signedAmount } });

      Swal.fire(
        "Success",
        `${coinAction === "add" ? "Added" : "Deducted"} ${Math.abs(
          amount
        )} coins successfully!`,
        "success"
      );

      fetchCustomers();
      setCoinDialogOpen(false);
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to update coins", "error");
    }
  };

  const totalCustomers = customers.length;
  const activeCustomers = customers.filter((c) => c.isActive).length;
  const totalRevenue = customers.reduce(
    (sum, c) => sum + (c.totalSpent || 0),
    0
  );
  const averageOrderValue =
    totalRevenue /
    (customers.reduce((sum, c) => sum + (c.totalOrders || 0), 0) || 1);
  const totalCoinsInCirculation = customers.reduce(
    (sum, c) => sum + (c.walletBalance || 0),
    0
  );
  const customersWithCoins = customers.filter(
    (c) => (c.walletBalance || 0) > 0
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Customer Management
          </h1>
          <p className="text-sm text-gray-600">
            Manage your customers and their wallets
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6">
        <Card>
          <CardHeader>
            <CardTitle>Total Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCustomers}</div>
          </CardContent>
        </Card>
        {/* <Card>
          <CardHeader>
            <CardTitle>Active Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCustomers}</div>
          </CardContent>
        </Card> */}
        <Card>
          <CardHeader>
            <CardTitle>Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalRevenue}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Avg Order Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{Math.round(averageOrderValue)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Coins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCoinsInCirculation}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Customers with Coins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customersWithCoins}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Blocked Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customers.filter(c => !c.active).length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Search Customers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Customer Table */}
      <Card>
        <CardHeader>
          <CardTitle>Customers ({filteredCustomers.length})</CardTitle>
          <CardDescription>Manage all customers from backend</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Wallet Balance</TableHead>
                <TableHead>Join Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{customer.name}</div>
                      <div className="text-sm text-gray-500">
                        ID: #{customer.id}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center">
                        <Mail className="mr-2 h-3 w-3" />
                        {customer.email}
                      </div>
                      <div className="flex items-center">
                        <Phone className="mr-2 h-3 w-3" />
                        {customer.phone}
                      </div>
                      {/* <div className="flex items-center"><MapPin className="mr-2 h-3 w-3" />{customer.address}</div> */}

                      <div className="flex items-center">
                        <MapPin className="mr-2 h-3 w-3" />
                        <select className="border rounded px-2 py-1 text-sm">
                          {customer.addresses?.length > 0 ? (
                            customer.addresses.map((addr) => (
                              <option key={addr.id}>
                                {addr.addressLine}, {addr.city}
                              </option>
                            ))
                          ) : (
                            <option>No addresses</option>
                          )}
                        </select>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {customer.totalOrders || 0}
                      </div>
                      {customer.lastOrderDate && (
                        <div className="text-sm text-gray-500">
                          Last: {customer.lastOrderDate}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Coins className="mr-2 h-4 w-4 text-yellow-500" />
                      <span className="font-medium">
                        {customer.walletBalance || 0}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm">
                      <Calendar className="mr-2 h-3 w-3" />
                      {customer.joinDate
                        ? new Date(customer.joinDate).toLocaleDateString()
                        : "N/A"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(customer)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCoinAction(customer)}
                      >
                        <Coins className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete "{customer.name}" and
                              all their data.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(customer.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      <Button
                        variant={customer.active ? "destructive" : "default"}
                        size="sm"
                        className={
                          !customer.active
                            ? "bg-green-600 hover:bg-green-700 text-white"
                            : "bg-red-600 hover:bg-red-700 text-white"
                        }
                        onClick={() => handleBlockToggle(customer)}
                      >
                        {customer.active ? "Block" : "Unblock"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Coin Management Dialog */}
      <Dialog open={coinDialogOpen} onOpenChange={setCoinDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Manage Wallet Coins</DialogTitle>
            <DialogDescription>
              {selectedCustomerForCoins &&
                `Manage wallet for ${selectedCustomerForCoins.name}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Current Balance</Label>
              <div className="flex items-center space-x-2 mt-1">
                <Coins className="h-5 w-5 text-yellow-500" />
                <span className="text-lg font-medium">
                  {selectedCustomerForCoins?.walletBalance || 0} coins
                </span>
              </div>
            </div>
            <div>
              <Label>Action</Label>
              <div className="flex space-x-2 mt-1">
                <Button
                  variant={coinAction === "add" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCoinAction("add")}
                >
                  <Plus className="mr-2 h-4 w-4" /> Add
                </Button>
                <Button
                  variant={coinAction === "deduct" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCoinAction("deduct")}
                >
                  <Minus className="mr-2 h-4 w-4" /> Deduct
                </Button>
              </div>
            </div>
            <div>
              <Label htmlFor="coinAmount">Amount</Label>
              <Input
                id="coinAmount"
                type="number"
                value={coinAmount}
                onChange={(e) => setCoinAmount(e.target.value)}
                placeholder="Enter coin amount"
                min="1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCoinDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={processCoinTransaction}
              disabled={!coinAmount || parseInt(coinAmount) <= 0}
            >
              {coinAction === "add" ? "Add" : "Deduct"} Coins
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {editingCustomer ? "Edit Customer" : "Add Customer"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, name: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                value={formData.email}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, email: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={formData.phone}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, phone: e.target.value }))
                }
                required
              />
            </div>
            {/* <div>
              <Label>Address</Label>
              <Input
                value={formData.address}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, address: e.target.value }))
                }
                required
              />
            </div> */}
            <DialogFooter>
              <Button variant="outline" type="button" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit">
                {editingCustomer ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CustomerManagement;
