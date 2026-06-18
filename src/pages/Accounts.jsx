import { useNavigate } from 'react-router-dom'
import { useGetAccountsQuery } from '../features/api/bankingApi'
import { Wallet, TrendingUp, Eye, Download } from 'lucide-react'

export default function Accounts() {
  const navigate = useNavigate()
  const { data: accounts, isLoading } = useGetAccountsQuery()

  if (isLoading) {
    return <div className="flex items-center justify-center h-96"><div className="text-slate-500">Loading...</div></div>
  }

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Accounts</h1>
          <p className="text-slate-500 mt-1">Manage your bank accounts</p>
        </div>
        <button className="btn-primary">+ Add Account</button>
      </div>

      <div className="card bg-gradient-to-br from-primary-600 to-primary-800 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-primary-100 text-sm font-medium">Total Balance</p>
            <p className="text-4xl font-bold mt-2">
              ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-primary-200 text-sm mt-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              <span>+8.2% from last month</span>
            </p>
          </div>
          <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center">
            <Wallet className="w-12 h-12" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {accounts.map(account => (
          <div key={account.id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 text-lg">{account.type}</h3>
                  <p className="text-sm text-slate-500">{account.accountNumber}</p>
                </div>
              </div>
              <span className="badge-green">{account.status}</span>
            </div>

            <div className="border-t border-slate-100 pt-4 mb-4">
              <p className="text-sm text-slate-500 mb-1">Available Balance</p>
              <p className="text-3xl font-bold text-slate-800">
                ${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-slate-50 p-3 rounded-lg">
                <p className="text-xs text-slate-500 mb-1">Interest Rate</p>
                <p className="text-lg font-semibold text-slate-800">{account.interestRate}%</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg">
                <p className="text-xs text-slate-500 mb-1">Currency</p>
                <p className="text-lg font-semibold text-slate-800">{account.currency}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                className="btn-secondary flex-1 flex items-center justify-center gap-2"
                onClick={() => navigate(`/accounts/${account.id}`)}
                aria-label={`View details for ${account.type} account ${account.accountNumber}`}
              >
                <Eye className="w-4 h-4" />
                View Details
              </button>
              <button className="btn-ghost">
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}