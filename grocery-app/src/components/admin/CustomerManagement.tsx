import { useEffect, useState } from "react";
import axiosInstance from "@/Service/axiosInstance";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Wallet, Search, Edit, Trash2 } from "lucide-react";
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

interface Customer {
  id: number;
  name: string;
  phone: string;
  totalOrders: number;
  walletBalance: number;
  joinDate: string;
}

const CustomerManagement = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllCustomers = async () => {
      try {
        setLoading(true);
        console.log("🚀 Fetching all users...");

        // ✅ Step 1: Fetch all users from backend
        const usersRes = await axiosInstance.get("/api/auth/allusers");
        const users = usersRes.data || [];
        console.log("👥 All users:", users);

        // ✅ Step 2: For each user, fetch wallet + orders info
        const allCustomers = await Promise.all(
          users.map(async (user: any) => {
            try {
              const [userDataRes, ordersRes] = await Promise.all([
                axiosInstance.get(`/api/auth/userdata/${user.id}`),
                axiosInstance.get(`/api/user/${user.id}/orders`),
              ]);

              const userData = userDataRes.data;
              const orders = ordersRes.data || [];

              return {
                id: user.id,
                name: user.name || "N/A",
                phone: user.phone || "N/A",
                totalOrders: orders.length,
                walletBalance: userData.walletBalance || 0,
                joinDate: user.otpExpiry || "-", 
              };
            } catch (innerErr) {
              console.warn(`⚠️ Failed fetching data for user ${user.id}:`, innerErr);
              return {
                id: user.id,
                name: user.name || "N/A",
                phone: user.phone || "N/A",
                totalOrders: 0,
                walletBalance: 0,
                joinDate:user.otpExpiry,
              };
            }
          })
        );

        // ✅ Step 3: Save to state
        console.log("✅ Final allCustomers:", allCustomers);
        setCustomers(allCustomers);
      } catch (error) {
        console.error("❌ Error fetching all customers:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllCustomers();
  }, []);

  // ✅ Filters for search
  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm)
  );

  // ✅ Dashboard summary
  const totalCustomers = customers.length;
  const totalOrders = customers.reduce((sum, c) => sum + c.totalOrders, 0);
  const totalCoins = customers.reduce((sum, c) => sum + c.walletBalance, 0);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-2">Customer Management</h2>
      <p className="text-muted-foreground mb-6">
        Manage your customer data efficiently
      </p>

      {/* ✅ Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Total Customers</CardTitle>
            <CardDescription>All customers count</CardDescription>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {totalCustomers}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Total Orders</CardTitle>
            <CardDescription>Total customer orders</CardDescription>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {totalOrders}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Total Coins</CardTitle>
            <CardDescription>Coins in system</CardDescription>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {totalCoins}
          </CardContent>
        </Card>
      </div>

      {/* ✅ Search */}
      <div className="flex items-center mb-4 gap-2">
        <Search className="w-5 h-5 text-muted-foreground" />
        <Input
          placeholder="Search customers..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-xs"
        />
      </div>

      {/* ✅ Customer Table */}
      <Card>
        <CardHeader>
          <CardTitle>Customer List ({filteredCustomers.length})</CardTitle>
          <CardDescription>
            Overview of customers fetched from backend
          </CardDescription>
        </CardHeader>

        <CardContent>
          {loading ? (
            <p className="text-center py-6">Loading customers...</p>
          ) : filteredCustomers.length === 0 ? (
            <p className="text-center py-6">No customers found</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Coin Balance</TableHead>
                  <TableHead>Join Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredCustomers.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{c.name}</TableCell>
                    <TableCell>{c.phone}</TableCell>
                    <TableCell className="text-center">
                      {c.totalOrders}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Wallet className="w-4 h-4 text-green-600" />
                        ₹ {c.walletBalance.toFixed(2)}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
  {c.joinDate !== "-" ? new Date(c.joinDate).toLocaleString() : "-"}
</TableCell>
                    <TableCell className="flex gap-2 justify-center">
                      <Button variant="outline" size="icon">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="icon">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Customer?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction>Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerManagement;
