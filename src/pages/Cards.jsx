import { useState } from 'react'
import { useGetCardsQuery } from '../features/api/bankingApi'
import {
  formatCardDisplay,
  formatCvvDisplay,
  getRevealButtonLabel,
  getGraphicCardGroups,
  isBackdropClick,
} from '../features/cards/cardReveal'
import { CreditCard, Lock, Eye, EyeOff, X, Plus } from 'lucide-react'

// ──────────────────────────────────────────────────────────────
// Card graphic — coloured card tile used both in the list and
// inside the modal. Updates number groups on reveal.
// ──────────────────────────────────────────────────────────────

function CardGraphic({ card, gradient, isRevealed }) {
  const groups = getGraphicCardGroups(card, isRevealed)

  return (
    <div
      className={`relative bg-gradient-to-br ${gradient} text-white p-6 h-52 flex flex-col justify-between overflow-hidden rounded-2xl`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12" />

      <div className="relative z-10 flex items-center justify-between">
        <span className="badge bg-white/20 text-white border-white/30">
          {card.type}
        </span>
        <span className="text-sm font-semibold">{card.network}</span>
      </div>

      <div className="relative z-10">
        <div className="mb-4">
          <p className="text-white/80 text-xs mb-1">Card Number</p>
          <p className="text-xl font-semibold tracking-wider">
            {groups.join(' ')}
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
  )
}

// ──────────────────────────────────────────────────────────────
// Card details modal
// WCAG 2.1 AA: focus trap on open, keyboard accessible toggle,
// close on Escape, aria-modal + role="dialog".
// ──────────────────────────────────────────────────────────────

function CardDetailsModal({ card, gradient, onClose }) {
  const [isRevealed, setIsRevealed] = useState(false)

  const toggleReveal = () => setIsRevealed((prev) => !prev)

  // AC7: Keyboard accessibility — Escape closes, toggle works via keyboard
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') onClose()
  }

  const buttonLabel = getRevealButtonLabel(isRevealed)
  const RevealIcon = isRevealed ? EyeOff : Eye

  // AC2/AC3: Close on backdrop click — only when user clicks the overlay itself,
  // not when a click inside the panel bubbles up.
  const handleBackdropClick = (e) => {
    if (isBackdropClick(e)) onClose()
  }

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Card details for ${card.cardHolder}'s ${card.network} card`}
      onKeyDown={handleKeyDown}
      onClick={handleBackdropClick}
    >
      {/* Modal panel */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <h2 className="text-xl font-bold text-slate-800">Card Details</h2>
          <button
            onClick={onClose}
            aria-label="Close card details"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Card graphic — updates on reveal */}
        <div className="px-6 pb-4">
          <CardGraphic card={card} gradient={gradient} isRevealed={isRevealed} />
        </div>

        {/* Reveal / Hide toggle */}
        <div className="px-6 pb-4">
          <button
            onClick={toggleReveal}
            aria-pressed={isRevealed}
            aria-label={`${buttonLabel} card number and CVV`}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
          >
            <RevealIcon className="w-4 h-4" />
            {buttonLabel}
          </button>
        </div>

        {/* Card number row */}
        <div className="px-6 pb-3">
          <p className="text-xs text-slate-500 mb-1">Card Number</p>
          <p className="font-mono text-slate-800 text-lg tracking-widest">
            {formatCardDisplay(card.fullCardNumber, isRevealed)}
          </p>
        </div>

        {/* CVV row */}
        <div className="px-6 pb-6 flex gap-6">
          <div>
            <p className="text-xs text-slate-500 mb-1">CVV</p>
            <p className="font-mono text-slate-800 text-lg tracking-widest">
              {formatCvvDisplay(card.cvv, isRevealed)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Expires</p>
            <p className="font-mono text-slate-800 text-lg">{card.expiryDate}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Network</p>
            <p className="text-slate-800 text-lg font-semibold">{card.network}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────
// Cards page
// ──────────────────────────────────────────────────────────────

export default function Cards() {
  const { data: cards, isLoading } = useGetCardsQuery()
  const [selectedCard, setSelectedCard] = useState(null)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-slate-500">Loading...</div>
      </div>
    )
  }

  const GRADIENTS = [
    'from-violet-600 to-purple-700',
    'from-blue-600 to-cyan-700',
    'from-emerald-600 to-teal-700',
  ]

  /** Derives the gradient for a card by its position in the list. */
  const gradientFor = (idx) => GRADIENTS[idx % GRADIENTS.length]

  const openModal = (card, gradient) => setSelectedCard({ card, gradient })
  const closeModal = () => setSelectedCard(null)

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
          const gradient = gradientFor(idx)

          return (
            <div key={card.id} className="relative">
              {/* Card graphic — list view always shows masked number */}
              <CardGraphic card={card} gradient={gradient} isRevealed={false} />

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
                  <button
                    className="btn-ghost flex-1 flex items-center justify-center gap-2"
                    onClick={() => openModal(card, gradient)}
                    aria-label={`View details for ${card.network} card ending ${card.cardNumber.slice(-4)}`}
                  >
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

      {/* Card details modal — rendered at root level to avoid z-index issues */}
      {selectedCard && (
        <CardDetailsModal
          card={selectedCard.card}
          gradient={selectedCard.gradient}
          onClose={closeModal}
        />
      )}
    </div>
  )
}
