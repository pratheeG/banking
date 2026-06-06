import { useGetCardsQuery } from '../features/api/bankingApi'
import { CreditCard, Lock, Eye, Plus } from 'lucide-react'

export default function Cards() {
  const { data: cards, isLoading } = useGetCardsQuery()

  if (isLoading) {
    return <div className="flex items-center justify-center h-96"><div className="text-slate-500">Loading...</div></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Cards</h1>
          <p className="text-slate-500 mt-1">Manage your credit and debit cards</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Request New Card
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {cards.map((card, idx) => {
          const gradients = [
            'from-violet-600 to-purple-700',
            'from-blue-600 to-cyan-700',
            'from-emerald-600 to-teal-700',
          ]
          
          return (
            <div key={card.id} className="relative">
              <div className={`card bg-gradient-to-br ${gradients[idx % 3]} text-white p-6 h-52 flex flex-col justify-between overflow-hidden`}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>
                
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="badge bg-white/20 text-white border-white/30">
                      {card.type}
                    </span>
                    <span className="text-sm font-semibold">{card.network}</span>
                  </div>
                </div>

                <div className="relative z-10">
                  <div className="mb-4">
                    <p className="text-white/80 text-xs mb-1">Card Number</p>
                    <p className="text-xl font-semibold tracking-wider">
                      •••• •••• •••• {card.cardNumber.slice(-4)}
                    </p>
                  </div>

                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-white/80 text-xs mb-1">Cardholder</p>
                      <p className="font-semibold">{card.cardHolder}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white/80 text-xs mb-1">Expires</p>
                      <p className="font-semibold">{card.expiryDate}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card mt-4">
                {card.type === 'Credit' ? (
                  <>
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <p className="text-sm text-slate-500">Current Balance</p>
                        <p className="text-2xl font-bold text-slate-800">
                          ${card.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-slate-500">Credit Limit</p>
                        <p className="text-lg font-semibold text-slate-800">
                          ${card.creditLimit.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="w-full bg-slate-200 rounded-full h-2 mb-2">
                      <div 
                        className="bg-primary-600 h-2 rounded-full" 
                        style={{ width: `${(card.balance / card.creditLimit) * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500">
                      {((card.balance / card.creditLimit) * 100).toFixed(1)}% utilized
                    </p>
                  </>
                ) : (
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Available Balance</p>
                    <p className="text-2xl font-bold text-slate-800">
                      ${card.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                )}

                <div className="flex gap-2 mt-4">
                  <button className="btn-ghost flex-1 flex items-center justify-center gap-2">
                    <Eye className="w-4 h-4" />
                    View Details
                  </button>
                  <button className="btn-ghost flex-1 flex items-center justify-center gap-2">
                    <Lock className="w-4 h-4" />
                    Lock Card
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Card Benefits</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <CreditCard className="w-6 h-6 text-primary-600" />
            </div>
            <h4 className="font-semibold text-slate-800 mb-1">Cashback Rewards</h4>
            <p className="text-sm text-slate-500">Earn up to 5% cashback on all purchases</p>
          </div>
          <div className="text-center p-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6 text-emerald-600" />
            </div>
            <h4 className="font-semibold text-slate-800 mb-1">Fraud Protection</h4>
            <p className="text-sm text-slate-500">24/7 monitoring and zero liability coverage</p>
          </div>
          <div className="text-center p-4">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <CreditCard className="w-6 h-6 text-purple-600" />
            </div>
            <h4 className="font-semibold text-slate-800 mb-1">Travel Benefits</h4>
            <p className="text-sm text-slate-500">Airport lounge access and travel insurance</p>
          </div>
        </div>
      </div>
    </div>
  )
}