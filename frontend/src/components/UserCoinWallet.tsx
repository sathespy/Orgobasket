// @ts-nocheck
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { 
  Coins, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  CheckCircle, 
  XCircle,
  Calendar,
  Gift,
  ShoppingBag
} from "lucide-react"
import { 
  sampleCoinTransactions, 
  sampleUserWallets, 
  formatCoinAmount,
  CoinTransaction 
} from "../admin/coin-system"

interface UserCoinWalletProps {
  userId: number
}

const UserCoinWallet = ({ userId }: UserCoinWalletProps) => {
  const [userWallets] = useState(sampleUserWallets)
  const [coinTransactions] = useState(sampleCoinTransactions)
  
  const userWallet = userWallets.find(w => w.userId === userId)
  const userTransactions = coinTransactions
    .filter(t => t.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  if (!userWallet) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            <Coins className="mx-auto h-12 w-12 mb-4" />
            <p>No wallet found for this user</p>
          </div>
        </CardContent>
      </Card>
    )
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

  const getTypeIcon = (type: string) => {
    return type === 'credit' ? 
      <TrendingUp className="h-4 w-4 text-green-500" /> : 
      <TrendingDown className="h-4 w-4 text-red-500" />
  }

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'refund':
        return <Gift className="h-4 w-4 text-blue-500" />
      case 'admin_credit':
        return <Coins className="h-4 w-4 text-yellow-500" />
      case 'purchase':
        return <ShoppingBag className="h-4 w-4 text-purple-500" />
      default:
        return <Coins className="h-4 w-4 text-gray-500" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Wallet Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userWallet.coinBalance}</div>
            <p className="text-xs text-muted-foreground">coins available</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earned</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userWallet.totalEarned}</div>
            <p className="text-xs text-muted-foreground">coins earned</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userWallet.totalSpent}</div>
            <p className="text-xs text-muted-foreground">coins spent</p>
          </CardContent>
        </Card>
      </div>

      {/* How to Use Coins */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Coins className="mr-2 h-5 w-5 text-yellow-500" />
            How to Use Your Coins
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <h4 className="font-medium text-green-600">Earn Coins</h4>
                <ul className="text-sm space-y-1 text-gray-600">
                  <li>• Refunds are automatically converted to coins</li>
                  <li>• Welcome bonus for new users</li>
                  <li>• Special promotions and offers</li>
                  <li>• Referral bonuses</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-blue-600">Spend Coins</h4>
                <ul className="text-sm space-y-1 text-gray-600">
                  <li>• Use coins as payment during checkout</li>
                  <li>• 1 coin = ₹1 value</li>
                  <li>• Partial payments (coins + cash)</li>
                  <li>• Exclusive coin-only offers</li>
                </ul>
              </div>
            </div>
            <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> Coins never expire and can be used for any purchase. 
                You can combine coins with other payment methods for maximum flexibility.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>
            Your complete coin transaction history
          </CardDescription>
        </CardHeader>
        <CardContent>
          {userTransactions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Coins className="mx-auto h-12 w-12 mb-4" />
              <p>No transactions yet</p>
              <p className="text-sm">Your coin transactions will appear here</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {userTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      <div className="flex items-center">
                        {getTypeIcon(transaction.type)}
                        <span className="ml-2 capitalize">{transaction.type}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      <span className={transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'}>
                        {transaction.type === 'credit' ? '+' : '-'}{transaction.amount}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        {getSourceIcon(transaction.source)}
                        <span className="ml-2 capitalize">{transaction.source.replace('_', ' ')}</span>
                      </div>
                    </TableCell>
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
                        <Badge 
                          variant={transaction.status === 'completed' ? 'default' : 'secondary'} 
                          className="ml-2 capitalize"
                        >
                          {transaction.status}
                        </Badge>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default UserCoinWallet
