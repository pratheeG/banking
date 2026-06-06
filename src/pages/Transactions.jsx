import { useState } from 'react'
import { useGetTransactionsQuery } from '../features/api/bankingApi'
import { TrendingUp, TrendingDown, Filter, Download, Search } from 'lucide-react'

export default function Transactions() {
  const [filters, setFilters] = useState({ type: 'all', search: '' })
  const { data: transactions, isLoading } = useGetTransactionsQuery(filters)

  const filteredTransactions = transactions?.filter(txn =>
    txn.merchant.toLowerCase().includes(filters.search.toLowerCase()) ||
    txn.description.toLowerCase().includes(filters.search.toLowerCase())
  ) || []

  if (isLoading) {
    return <div className="flex items-center justify-center h-96"><div className="text-slate-500">Loading...</div></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Transactions</h1>
          <p className="text-slate-500 mt-1">View and manage your transaction history</p>
        </div>
        <button className="btn-secondary flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              className="input pl-10"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <select
            className="input md:w-48"
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          >
            <option value="all">All Types</option>
            <option value="credit">Credit</option>
            <option value="debit">Debit</option>
            <option value="transfer">Transfer</option>
            <option value="payment">Payment</option>
          </select>
          <button className="btn-secondary flex items-center gap-2 whitespace-nowrap">
            <Filter className="w-4 h-4" />
            More Filters
          </button>
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Date</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Description</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Category</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Type</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Status</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-slate-600">Amount</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map(txn => (
                <tr key={txn.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="text-sm text-slate-800">
                      {new Date(txn.date).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </div>
                    <div className="text-xs text-slate-500">
                      {new Date(txn.date).toLocaleTimeString('en-US', { 
                        hour: '2-digit', 
                        minute: '2-digit'
                      })}
                    </div>
                  </td>
                  <td className="py-4 px-4">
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
                        <p className="font-medium text-slate-800">{txn.merchant}</p>
                        <p className="text-xs text-slate-500">{txn.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="badge-blue">{txn.category}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-slate-600 capitalize">{txn.type}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`badge ${
                      txn.status === 'completed' ? 'badge-green' : 'badge-yellow'
                    }`}>
                      {txn.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <p className={`font-bold text-base ${
                      txn.isCredit ? 'text-emerald-600' : 'text-red-600'
                    }`}>
                      {txn.isCredit ? '+' : '-'}${parseFloat(txn.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTransactions.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-500">No transactions found</p>
          </div>
        )}
      </div>
    </div>
  )
}