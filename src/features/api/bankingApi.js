import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'

// ──────────────────────────────────────────────────────────────
// Mock data
// ──────────────────────────────────────────────────────────────

const generateTransactions = (count = 50) => {
  const types = ['debit', 'credit', 'transfer', 'payment']
  const categories = ['Shopping', 'Food & Dining', 'Bills & Utilities', 'Transportation', 'Entertainment', 'Healthcare', 'Salary', 'Investment', 'Transfer']
  const merchants = ['Amazon', 'Walmart', 'Starbucks', 'Shell Gas', 'Netflix', 'Electric Co', 'Water Dept', 'Uber', 'Apple Store']

  return Array.from({ length: count }, (_, i) => {
    const type = types[Math.floor(Math.random() * types.length)]
    const isCredit = type === 'credit' || type === 'transfer' && Math.random() > 0.5
    return {
      id: `TXN${String(100000 + i).padStart(6, '0')}`,
      date: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
      type,
      category: categories[Math.floor(Math.random() * categories.length)],
      merchant: merchants[Math.floor(Math.random() * merchants.length)],
      amount: (Math.random() * 1000 + 10).toFixed(2),
      isCredit,
      balance: (Math.random() * 50000 + 1000).toFixed(2),
      status: Math.random() > 0.1 ? 'completed' : 'pending',
      description: `Payment to ${merchants[Math.floor(Math.random() * merchants.length)]}`,
    }
  }).sort((a, b) => new Date(b.date) - new Date(a.date))
}

export const mockAccounts = [
  { id: 'ACC001', type: 'Savings', accountNumber: '****4521', balance: 45230.50, currency: 'USD', status: 'active', interestRate: 3.5 },
  { id: 'ACC002', type: 'Checking', accountNumber: '****7832', balance: 12456.75, currency: 'USD', status: 'active', interestRate: 0.5 },
  { id: 'ACC003', type: 'Investment', accountNumber: '****9214', balance: 78920.00, currency: 'USD', status: 'active', interestRate: 5.2 },
  { id: 'ACC004', type: 'Fixed Deposit', accountNumber: '****3345', balance: 100000.00, currency: 'USD', status: 'active', interestRate: 6.5 },
]

/**
 * Mock card records.
 * Each card exposes:
 *  - cardNumber       masked display value (****XXXX), never modified
 *  - fullCardNumber   full PAN: 16 digits for Visa/Mastercard, 15 for Amex
 *  - cvv              security code: 3 digits for Visa/MC, 4 for Amex
 */
export const mockCards = [
  {
    id: 'CARD001',
    type: 'Credit',
    cardNumber: '****5678',
    fullCardNumber: '4532015112830366',
    cvv: '123',
    cardHolder: 'John Doe',
    expiryDate: '12/26',
    balance: 2340.50,
    creditLimit: 15000,
    status: 'active',
    network: 'Visa',
  },
  {
    id: 'CARD002',
    type: 'Debit',
    cardNumber: '****1234',
    fullCardNumber: '5425233430109903',
    cvv: '456',
    cardHolder: 'John Doe',
    expiryDate: '09/27',
    balance: 12456.75,
    creditLimit: null,
    status: 'active',
    network: 'Mastercard',
  },
  {
    id: 'CARD003',
    type: 'Credit',
    cardNumber: '****9012',
    fullCardNumber: '371449635398431',
    cvv: '7890',
    cardHolder: 'John Doe',
    expiryDate: '06/28',
    balance: 890.20,
    creditLimit: 25000,
    status: 'active',
    network: 'Amex',
  },
]

export const mockLoans = [
  { id: 'LOAN001', type: 'Home Loan', principal: 250000, outstanding: 187500, interestRate: 4.5, tenure: 240, tenureElapsed: 48, emiAmount: 1583.33, nextDueDate: '2026-07-01', status: 'active' },
  { id: 'LOAN002', type: 'Car Loan', principal: 35000, outstanding: 18200, interestRate: 6.2, tenure: 60, tenureElapsed: 28, emiAmount: 679.17, nextDueDate: '2026-06-15', status: 'active' },
  { id: 'LOAN003', type: 'Personal Loan', principal: 10000, outstanding: 4500, interestRate: 8.5, tenure: 24, tenureElapsed: 14, emiAmount: 458.33, nextDueDate: '2026-06-20', status: 'active' },
]

export const mockTransactions = generateTransactions(100)

export const mockDashboardStats = {
  totalBalance: mockAccounts.reduce((sum, acc) => sum + acc.balance, 0),
  monthlyIncome: 8540.00,
  monthlyExpenses: 4320.75,
  creditScore: 785,
  activeAccounts: mockAccounts.filter(a => a.status === 'active').length,
  totalLoans: mockLoans.reduce((sum, loan) => sum + loan.outstanding, 0),
}

// ──────────────────────────────────────────────────────────────
// Pure query functions — exported for direct unit testing
// ──────────────────────────────────────────────────────────────

export const fetchDashboard = async () => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return {
    data: {
      stats: mockDashboardStats,
      recentTransactions: mockTransactions.slice(0, 5),
      accounts: mockAccounts.slice(0, 2),
    },
  }
}

export const fetchAccounts = async () => {
  await new Promise(resolve => setTimeout(resolve, 200))
  return { data: mockAccounts }
}

export const fetchAccountById = async ({ id }) => {
  await new Promise(resolve => setTimeout(resolve, 200))
  const account = mockAccounts.find(a => a.id === id)
  return account ? { data: account } : { error: 'Account not found' }
}

export const fetchTransactions = async ({ accountId, type, startDate, endDate } = {}) => {
  await new Promise(resolve => setTimeout(resolve, 250))
  let filtered = [...mockTransactions]

  if (accountId && accountId !== 'all') {
    filtered = filtered.filter(t => t.accountId === accountId)
  }
  if (type && type !== 'all') {
    filtered = filtered.filter(t => t.type === type)
  }
  if (startDate) {
    filtered = filtered.filter(t => new Date(t.date) >= new Date(startDate))
  }
  if (endDate) {
    filtered = filtered.filter(t => new Date(t.date) <= new Date(endDate))
  }

  return { data: filtered }
}

export const fetchCards = async () => {
  await new Promise(resolve => setTimeout(resolve, 200))
  return { data: mockCards }
}

export const fetchLoans = async () => {
  await new Promise(resolve => setTimeout(resolve, 200))
  return { data: mockLoans }
}

export const executeTransfer = async ({ fromAccount, toAccount, amount, description }) => {
  await new Promise(resolve => setTimeout(resolve, 800))

  const transaction = {
    id: `TXN${String(Math.floor(Math.random() * 900000) + 100000)}`,
    date: new Date().toISOString(),
    type: 'transfer',
    category: 'Transfer',
    merchant: toAccount,
    amount: parseFloat(amount),
    isCredit: false,
    balance: mockAccounts[0].balance - parseFloat(amount),
    status: 'completed',
    description: description || `Transfer to ${toAccount}`,
  }

  mockTransactions.unshift(transaction)
  return { data: transaction }
}

// ──────────────────────────────────────────────────────────────
// RTK Query API — delegates to the pure query functions above
// ──────────────────────────────────────────────────────────────

export const bankingApi = createApi({
  reducerPath: 'bankingApi',
  baseQuery: fakeBaseQuery(),
  tagTypes: ['Accounts', 'Transactions', 'Cards', 'Loans', 'Dashboard'],
  endpoints: (builder) => ({
    getDashboard: builder.query({
      queryFn: fetchDashboard,
      providesTags: ['Dashboard'],
    }),

    getAccounts: builder.query({
      queryFn: fetchAccounts,
      providesTags: ['Accounts'],
    }),

    getAccountById: builder.query({
      queryFn: fetchAccountById,
      providesTags: (result, error, { id }) => [{ type: 'Accounts', id }],
    }),

    getTransactions: builder.query({
      queryFn: fetchTransactions,
      providesTags: ['Transactions'],
    }),

    getCards: builder.query({
      queryFn: fetchCards,
      providesTags: ['Cards'],
    }),

    getLoans: builder.query({
      queryFn: fetchLoans,
      providesTags: ['Loans'],
    }),

    createTransfer: builder.mutation({
      queryFn: executeTransfer,
      invalidatesTags: ['Transactions', 'Accounts', 'Dashboard'],
    }),
  }),
})

export const {
  useGetDashboardQuery,
  useGetAccountsQuery,
  useGetAccountByIdQuery,
  useGetTransactionsQuery,
  useGetCardsQuery,
  useGetLoansQuery,
  useCreateTransferMutation,
} = bankingApi
