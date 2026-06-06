import { useGetLoansQuery } from '../features/api/bankingApi'
import { Landmark, Calendar, TrendingDown, FileText } from 'lucide-react'

export default function Loans() {
  const { data: loans, isLoading } = useGetLoansQuery()

  if (isLoading) {
    return <div className="flex items-center justify-center h-96"><div className="text-slate-500">Loading...</div></div>
  }

  const totalOutstanding = loans.reduce((sum, loan) => sum + loan.outstanding, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Loans</h1>
          <p className="text-slate-500 mt-1">Manage your loan accounts</p>
        </div>
        <button className="btn-primary">Apply for New Loan</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-100 rounded-xl">
              <Landmark className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Total Outstanding</p>
              <p className="text-2xl font-bold text-slate-800">
                ${totalOutstanding.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-100 rounded-xl">
              <TrendingDown className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Monthly EMI</p>
              <p className="text-2xl font-bold text-slate-800">
                ${loans.reduce((sum, l) => sum + l.emiAmount, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 rounded-xl">
              <FileText className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Active Loans</p>
              <p className="text-2xl font-bold text-slate-800">{loans.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {loans.map(loan => {
          const percentagePaid = ((loan.tenureElapsed / loan.tenure) * 100).toFixed(1)
          const percentageOutstanding = ((loan.outstanding / loan.principal) * 100).toFixed(1)

          return (
            <div key={loan.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Landmark className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-slate-800">{loan.type}</h3>
                    <p className="text-sm text-slate-500 mt-1">{loan.id}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="badge-green">{loan.status}</span>
                      <span className="text-sm text-slate-600">{loan.interestRate}% Interest Rate</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 flex-1">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Principal Amount</p>
                    <p className="text-lg font-semibold text-slate-800">
                      ${loan.principal.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Outstanding</p>
                    <p className="text-lg font-semibold text-red-600">
                      ${loan.outstanding.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Monthly EMI</p>
                    <p className="text-lg font-semibold text-slate-800">
                      ${loan.emiAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Next Due Date</p>
                    <p className="text-sm font-semibold text-slate-800 flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(loan.nextDueDate).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">Loan Repayment Progress</span>
                    <span className="font-semibold text-slate-800">
                      {loan.tenureElapsed} / {loan.tenure} months ({percentagePaid}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div 
                      className="bg-emerald-500 h-2 rounded-full transition-all duration-500" 
                      style={{ width: `${percentagePaid}%` }}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button className="btn-secondary flex-1">View Schedule</button>
                  <button className="btn-primary">Pay Now</button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}