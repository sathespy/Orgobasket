import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { 
  Coins, 
  Search, 
  Plus, 
  Minus, 
  TrendingUp, 
  TrendingDown, 
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Calendar,
  User
} from "lucide-react"
import { 
  sampleCoinTransactions, 
  sampleUserWallets, 
  sampleRefundRequests,
  CoinTransaction, 
  UserWallet, 
  RefundRequest,
  formatCoinAmount 
} from "./coin-system"

const CoinManagement = () => {
  const [coinTransactions, setCoinTransactions] = useState<CoinTransaction[]>(sampleCoinTransactions)
  const [userWallets, setUserWallets] = useState<UserWallet[]>(sampleUserWallets)
  const [refundRequests, setRefundRequests] = useState<RefundRequest[]>(sampleRefundRequests)
  
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [isRefundDialogOpen, setIsRefundDialogOpen] = useState(false)
  const [selectedRefund, setSelectedRefund] = useState<RefundRequest | null>(null)

  const filteredTransactions = coinTransactions.filter(transaction => {
    const matchesSearch = transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.userId.toString().includes(searchTerm)
    const matchesStatus = statusFilter === "all" || transaction.status === statusFilter
    const matchesType = typeFilter === "all" || transaction.type === typeFilter
    return matchesSearch && matchesStatus && matchesType
  })

  const handleRefundApproval = (refundId: number) => {
    setRefundRequests(prev => prev.map(refund => 
      refund.id === refundId 
        ? { 
            ...refund, 
            status: 'processed',
            processedAt: new Date().toISOString(),
            processedBy: 'admin'
          }
        : refund
    ))
    
    // Add coins to user wallet
    const refund = refundRequests.find(r => r.id === refundId)
    if (refund) {
      setUserWallets(prev => prev.map(wallet => 
        wallet.userId === refund.userId 
          ? { 
              ...wallet, 
              coinBalance: wallet.coinBalance + refund.amount,
              totalEarned: wallet.totalEarned + refund.amount,
              lastTransactionDate: new Date().toISOString()
            }
          : wallet
      ))
      
      // Add transaction record
      const newTransaction: CoinTransaction = {
        id: Math.max(...coinTransactions.map(t => t.id)) + 1,
        userId: refund.userId,
        amount: refund.amount,
        type: 'credit',
        source: 'refund',
        description: `Refund for Order #${refund.orderId}`,
        orderId: refund.orderId,
        createdAt: new Date().toISOString(),
        status: 'completed'
      }
      setCoinTransactions(prev => [newTransaction, ...prev])
    }
  }

  const handleRefundRejection = (refundId: number) => {
    setRefundRequests(prev => prev.map(refund => 
      refund.id === refundId 
        ? { 
            ...refund, 
            status: 'rejected',
            processedAt: new Date().toISOString(),
            processedBy: 'admin'
          }
        : refund
    ))
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      completed: "default",
      pending: "secondary",
      cancelled: "destructive"
    } as const

    return (
      <Badge variant={variants[status as keyof typeof variants]} className="capitalize">
        {status}
      </Badge>
    )
  }

  const getTypeIcon = (type: string) => {
    return type === 'credit' ? 
      <TrendingUp className="h-4 w-4 text-green-500" /> : 
      <TrendingDown className="h-4 w-4 text-red-500" />
  }

  const totalCoinsInCirculation = userWallets.reduce((sum, wallet) => sum + wallet.coinBalance, 0)
  const totalCoinsEarned = userWallets.reduce((sum, wallet) => sum + wallet.totalEarned, 0)
  const totalCoinsSpent = userWallets.reduce((sum, wallet) => sum + wallet.totalSpent, 0)
  const pendingRefunds = refundRequests.filter(r => r.status === 'pending').length
  const totalRefundAmount = refundRequests.filter(r => r.status === 'pending').reduce((sum, r) => sum + r.amount, 0)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Coin Management</h1>
          <p className="text-sm text-gray-600">Manage user coins and refund requests</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Coins in Circulation</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCoinsInCirculation}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Coins Earned</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCoinsEarned}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Coins Spent</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCoinsSpent}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Refunds</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingRefunds}</div>
            <p className="text-xs text-muted-foreground">
              ₹{totalRefundAmount} total amount
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Refund Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Refund Requests</CardTitle>
          <CardDescription>
            Process refund requests and convert them to coins
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Order ID</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Requested</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {refundRequests.filter(r => r.status === 'pending').map((refund) => (
                <TableRow key={refund.id}>
                  <TableCell className="font-medium">#{refund.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <User className="mr-2 h-4 w-4" />
                      User #{refund.userId}
                    </div>
                  </TableCell>
                  <TableCell>#{refund.orderId}</TableCell>
                  <TableCell className="font-medium">₹{refund.amount}</TableCell>
                  <TableCell className="max-w-xs truncate">{refund.reason}</TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm">
                      <Calendar className="mr-2 h-3 w-3" />
                      {refund.requestedAt.split(' ')[0]}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">Pending</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRefundApproval(refund.id)}
                      >
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRefundRejection(refund.id)}
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle>Coin Transaction History</CardTitle>
          <CardDescription>
            View all coin transactions and activities
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search transactions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="credit">Credit</SelectItem>
                <SelectItem value="debit">Debit</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction ID</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="font-medium">#{transaction.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <User className="mr-2 h-4 w-4" />
                      User #{transaction.userId}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      {getTypeIcon(transaction.type)}
                      <span className="ml-2 capitalize">{transaction.type}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {transaction.type === 'credit' ? '+' : '-'}{transaction.amount}
                  </TableCell>
                  <TableCell className="capitalize">{transaction.source}</TableCell>
                  <TableCell className="max-w-xs truncate">{transaction.description}</TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm">
                      <Calendar className="mr-2 h-3 w-3" />
                      {transaction.createdAt.split(' ')[0]}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      {getStatusIcon(transaction.status)}
                      <span className="ml-2">{getStatusBadge(transaction.status)}</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default CoinManagement
