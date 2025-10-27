export interface CoinTransaction {
  id: number
  userId: number
  amount: number
  type: 'credit' | 'debit'
  source: 'refund' | 'admin_credit' | 'admin_debit' | 'purchase'
  description: string
  orderId?: number
  createdAt: string
  status: 'completed' | 'pending' | 'cancelled'
}

export interface UserWallet {
  userId: number
  userName: string
  userEmail: string
  coinBalance: number
  totalEarned: number
  totalSpent: number
  lastTransactionDate?: string
  isActive: boolean
}

export interface RefundRequest {
  id: number
  orderId: number
  userId: number
  amount: number
  reason: string
  status: 'pending' | 'approved' | 'rejected' | 'processed'
  requestedAt: string
  processedAt?: string
  processedBy?: string
  refundType: 'cash' | 'coin'
}

// Sample coin transactions data
export const sampleCoinTransactions: CoinTransaction[] = [
  {
    id: 1,
    userId: 1,
    amount: 50,
    type: 'credit',
    source: 'refund',
    description: 'Refund for Order #1234 - Fresh Red Apples',
    orderId: 1,
    createdAt: '2024-01-15 10:30:00',
    status: 'completed'
  },
  {
    id: 2,
    userId: 1,
    amount: 25,
    type: 'credit',
    source: 'admin_credit',
    description: 'Welcome bonus coins',
    createdAt: '2024-01-01 09:00:00',
    status: 'completed'
  },
  {
    id: 3,
    userId: 2,
    amount: 75,
    type: 'credit',
    source: 'refund',
    description: 'Refund for Order #1235 - Full Cream Milk',
    orderId: 2,
    createdAt: '2024-01-14 15:45:00',
    status: 'completed'
  },
  {
    id: 4,
    userId: 1,
    amount: 30,
    type: 'debit',
    source: 'purchase',
    description: 'Used coins for Order #1236',
    orderId: 3,
    createdAt: '2024-01-16 11:20:00',
    status: 'completed'
  }
]

// Sample user wallets data
export const sampleUserWallets: UserWallet[] = [
  {
    userId: 1,
    userName: 'John Doe',
    userEmail: 'john@example.com',
    coinBalance: 45,
    totalEarned: 75,
    totalSpent: 30,
    lastTransactionDate: '2024-01-16 11:20:00',
    isActive: true
  },
  {
    userId: 2,
    userName: 'Jane Smith',
    userEmail: 'jane@example.com',
    coinBalance: 75,
    totalEarned: 75,
    totalSpent: 0,
    lastTransactionDate: '2024-01-14 15:45:00',
    isActive: true
  },
  {
    userId: 3,
    userName: 'Mike Johnson',
    userEmail: 'mike@example.com',
    coinBalance: 0,
    totalEarned: 0,
    totalSpent: 0,
    isActive: true
  },
  {
    userId: 4,
    userName: 'Sarah Wilson',
    userEmail: 'sarah@example.com',
    coinBalance: 0,
    totalEarned: 0,
    totalSpent: 0,
    isActive: true
  }
]

// Sample refund requests
export const sampleRefundRequests: RefundRequest[] = [
  {
    id: 1,
    orderId: 1,
    userId: 1,
    amount: 50,
    reason: 'Product damaged during delivery',
    status: 'processed',
    requestedAt: '2024-01-15 09:00:00',
    processedAt: '2024-01-15 10:30:00',
    processedBy: 'admin',
    refundType: 'coin'
  },
  {
    id: 2,
    orderId: 2,
    userId: 2,
    amount: 75,
    reason: 'Wrong product delivered',
    status: 'processed',
    requestedAt: '2024-01-14 14:00:00',
    processedAt: '2024-01-14 15:45:00',
    processedBy: 'admin',
    refundType: 'coin'
  },
  {
    id: 3,
    orderId: 3,
    userId: 3,
    amount: 100,
    reason: 'Order cancelled by customer',
    status: 'pending',
    requestedAt: '2024-01-16 12:00:00',
    refundType: 'coin'
  }
]

// Helper functions
export const getCoinBalance = (userId: number, wallets: UserWallet[]): number => {
  const wallet = wallets.find(w => w.userId === userId)
  return wallet?.coinBalance || 0
}

export const addCoins = (userId: number, amount: number, wallets: UserWallet[]): UserWallet[] => {
  return wallets.map(wallet => 
    wallet.userId === userId 
      ? { 
          ...wallet, 
          coinBalance: wallet.coinBalance + amount,
          totalEarned: wallet.totalEarned + amount,
          lastTransactionDate: new Date().toISOString()
        }
      : wallet
  )
}

export const deductCoins = (userId: number, amount: number, wallets: UserWallet[]): UserWallet[] => {
  return wallets.map(wallet => 
    wallet.userId === userId 
      ? { 
          ...wallet, 
          coinBalance: Math.max(0, wallet.coinBalance - amount),
          totalSpent: wallet.totalSpent + amount,
          lastTransactionDate: new Date().toISOString()
        }
      : wallet
  )
}

export const formatCoinAmount = (amount: number): string => {
  return `${amount} coins`
}

export const getCoinTransactionHistory = (userId: number, transactions: CoinTransaction[]): CoinTransaction[] => {
  return transactions
    .filter(t => t.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}
