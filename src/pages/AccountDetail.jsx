/**
 * KAN-42 — Account Detail Page (/accounts/:id)
 *
 * Shell component: fetches account by ID from the store, renders
 * a summary view or a clear error state for unknown IDs.
 * Content (transactions, chart, quick actions) is added in later stories.
 */

import { useParams, useNavigate } from 'react-router-dom'
import { Wallet, ArrowLeft } from 'lucide-react'
import { useGetAccountByIdQuery } from '../features/api/bankingApi'

// ── Sub-components ───────────────────────────────────────────────────────────

function LoadingState() {
  return (
    <div className="flex items-center justify-center h-96" aria-busy="true">
      <div className="text-slate-500">Loading account...</div>
    </div>
  )
}

function NotFoundState({ id }) {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col items-center justify-center h-96 gap-4">
      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center" aria-hidden="true">
        <Wallet className="w-8 h-8 text-red-500" />
      </div>
      <h2 className="text-2xl font-bold text-slate-800">Account not found</h2>
      <p className="text-slate-500">
        No account exists with the ID <span className="font-mono font-semibold">{id}</span>.
      </p>
      <button
        className="btn-secondary flex items-center gap-2"
        onClick={() => navigate('/accounts')}
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Accounts
      </button>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function AccountDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: account, isLoading, error } = useGetAccountByIdQuery({ id })

  if (isLoading) return <LoadingState />
  if (error || !account) return <NotFoundState id={id} />

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          className="btn-ghost p-2"
          onClick={() => navigate('/accounts')}
          aria-label="Back to accounts list"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center" aria-hidden="true">
          <Wallet className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-800">{account.type}</h1>
          <p className="text-slate-500">{account.accountNumber}</p>
        </div>
      </div>

      <div className="card">
        <p className="text-sm text-slate-500 mb-1">Available Balance</p>
        <p className="text-4xl font-bold text-slate-800">
          ${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="card">
          <p className="text-xs text-slate-500 mb-1">Interest Rate</p>
          <p className="text-2xl font-semibold text-slate-800">{account.interestRate}%</p>
        </div>
        <div className="card">
          <p className="text-xs text-slate-500 mb-1">Currency</p>
          <p className="text-2xl font-semibold text-slate-800">{account.currency}</p>
        </div>
      </div>
    </div>
  )
}
