import { useGetDashboardQuery } from '../features/api/bankingApi'
import { TrendingUp, TrendingDown, Wallet, CreditCard, DollarSign, Activity } from 'lucide-react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function Dashboard() {
  const { data, isLoading } = useGetDashboardQuery()

  if (isLoading) {
    return <div className="flex items-center justify-center h-96"><div className="text-slate-500">Loading...</div></div>
  }

  const { stats, recentTransactions, accounts } = data

  const chartData = [
    { month: 'Jan', income: 8200, expense: 4100 },
    { month: 'Feb', income: 7800, expense: 3900 },
    { month: 'Mar', income: 9100, expense: 4500 },
    { month: 'Apr', income: 8500, expense: 4200 },
    { month: 'May', income: 8700, expense: 4000 },
    { month: 'Jun', income: 8540, expense: 4320 },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 mt-1">Welcome back! Here's your financial overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-primary-100 rounded-xl">
              <Wallet className="w-6 h-6 text-primary-600" />
            </div>
            <span className="badge-green">+12.5%</span>
          </div>
          <div className="mt-4">
            <p className="text-sm text-slate-500 font-medium">Total Balance</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              ${stats.totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-emerald-100 rounded-xl">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
            <span className="badge-green">This month</span>
          </div>
          <div className="mt-4">
            <p className="text-sm text-slate-500 font-medium">Income</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              ${stats.monthlyIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-red-100 rounded-xl">
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
            <span className="badge-red">This month</span>
          </div>
          <div className="mt-4">
            <p className="text-sm text-slate-500 font-medium">Expenses</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              ${stats.monthlyExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Activity className="w-6 h-6 text-purple-600" />
            </div>
            <span className="badge-green">Excellent</span>
          </div>
          <div className="mt-4">
            <p className="text-sm text-slate-500 font-medium">Credit Score</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{stats.creditScore}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Income vs Expenses</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
              />
              <Bar dataKey="income" fill="#10b981" radius={[8, 8, 0, 0]} />
              <Bar dataKey="expense" fill="#ef4444" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Spending Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
              />
              <Line type="monotone" dataKey="expense" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Quick Access Accounts</h3>
          <div className="space-y-3">
            {accounts.map(account => (
              <div key={account.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
                    <Wallet className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{account.type}</p>
                    <p className="text-sm text-slate-500">{account.accountNumber}</p>
                  </div>
                </div>
                <p className="text-lg font-bold text-slate-800">
                  ${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Recent Transactions</h3>
          <div className="space-y-3">
            {recentTransactions.map(txn => (
              <div key={txn.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    txn.isCredit ? 'bg-emerald-100' : 'bg-red-100'
                  }`}>
                    {txn.isCredit ? (
                      <TrendingUp className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800 text-sm">{txn.merchant}</p>
                    <p className="text-xs text-slate-500">{new Date(txn.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <p className={`font-semibold ${txn.isCredit ? 'text-emerald-600' : 'text-red-600'}`}>
                  {txn.isCredit ? '+' : '-'}${txn.amount}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}