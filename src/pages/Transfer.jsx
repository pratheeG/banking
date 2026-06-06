import { useState } from 'react'
import { useGetAccountsQuery, useCreateTransferMutation } from '../features/api/bankingApi'
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react'

export default function Transfer() {
  const { data: accounts } = useGetAccountsQuery()
  const [createTransfer, { isLoading }] = useCreateTransferMutation()
  
  const [formData, setFormData] = useState({
    fromAccount: '',
    toAccount: '',
    amount: '',
    description: '',
  })
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    if (!formData.fromAccount || !formData.toAccount || !formData.amount) {
      setError('Please fill in all required fields')
      return
    }

    if (parseFloat(formData.amount) <= 0) {
      setError('Amount must be greater than 0')
      return
    }

    try {
      await createTransfer(formData).unwrap()
      setSuccess(true)
      setFormData({ fromAccount: '', toAccount: '', amount: '', description: '' })
      setTimeout(() => setSuccess(false), 5000)
    } catch (err) {
      setError('Transfer failed. Please try again.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Transfer Funds</h1>
        <p className="text-slate-500 mt-1">Send money between accounts instantly</p>
      </div>

      {success && (
        <div className="card bg-emerald-50 border-emerald-200 flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
          <div>
            <p className="font-semibold text-emerald-800">Transfer Successful!</p>
            <p className="text-sm text-emerald-600">Your funds have been transferred successfully.</p>
          </div>
        </div>
      )}

      {error && (
        <div className="card bg-red-50 border-red-200 flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-red-600" />
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="card space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                From Account *
              </label>
              <select
                className="input"
                value={formData.fromAccount}
                onChange={(e) => setFormData({ ...formData, fromAccount: e.target.value })}
                required
              >
                <option value="">Select account</option>
                {accounts?.map(account => (
                  <option key={account.id} value={account.accountNumber}>
                    {account.type} - {account.accountNumber} (${account.balance.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-center">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <ArrowRight className="w-6 h-6 text-primary-600" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                To Account / Beneficiary *
              </label>
              <input
                type="text"
                className="input"
                placeholder="Account number or UPI ID"
                value={formData.toAccount}
                onChange={(e) => setFormData({ ...formData, toAccount: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Amount *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">$</span>
                <input
                  type="number"
                  className="input pl-8"
                  placeholder="0.00"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Description (Optional)
              </label>
              <textarea
                className="input resize-none"
                rows="3"
                placeholder="Add a note..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="flex gap-3">
              <button 
                type="submit" 
                className="btn-primary flex-1"
                disabled={isLoading}
              >
                {isLoading ? 'Processing...' : 'Transfer Now'}
              </button>
              <button 
                type="button" 
                className="btn-secondary"
                onClick={() => setFormData({ fromAccount: '', toAccount: '', amount: '', description: '' })}
              >
                Reset
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold text-slate-800 mb-4">Transfer Limits</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Daily Limit</span>
                <span className="font-semibold text-slate-800">$50,000</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Per Transaction</span>
                <span className="font-semibold text-slate-800">$25,000</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Remaining Today</span>
                <span className="font-semibold text-emerald-600">$42,350</span>
              </div>
            </div>
          </div>

          <div className="card bg-primary-50 border-primary-200">
            <h3 className="font-semibold text-primary-900 mb-2">Quick Tips</h3>
            <ul className="text-sm text-primary-700 space-y-2">
              <li className="flex gap-2">
                <span>•</span>
                <span>Transfers are instant and secure</span>
              </li>
              <li className="flex gap-2">
                <span>•</span>
                <span>Verify account details before sending</span>
              </li>
              <li className="flex gap-2">
                <span>•</span>
                <span>Save beneficiaries for quick access</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}