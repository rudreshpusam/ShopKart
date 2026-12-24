import React from 'react'
import { FiCreditCard, FiSmartphone, FiDollarSign, FiTruck } from 'react-icons/fi'

export const PAYMENT_METHODS = [
  { id: 'UPI', name: 'UPI', icon: <FiSmartphone size={20} />, description: 'Google Pay, PhonePe, Paytm and other UPI apps' },
  { id: 'CREDIT_CARD', name: 'Credit Card', icon: <FiCreditCard size={20} />, description: 'Visa, Mastercard, RuPay, American Express' },
  { id: 'DEBIT_CARD', name: 'Debit Card', icon: <FiCreditCard size={20} />, description: 'All major bank debit cards' },
  { id: 'NET_BANKING', name: 'Net Banking', icon: <FiDollarSign size={20} />, description: 'Pay directly from your bank account' },
  { id: 'CASH_ON_DELIVERY', name: 'Cash on Delivery', icon: <FiTruck size={20} />, description: 'Pay when you receive the order' }
]

export const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Punjab National Bank', 'Bank of Baroda']

export const emptyPaymentDetails = { cardNumber: '', cardHolderName: '', expiry: '', cvv: '', upiId: '', bankName: '' }

/** Returns an error message for the entered details, or null when they look valid. */
export const validatePaymentDetails = (method, d) => {
  if (method === 'CREDIT_CARD' || method === 'DEBIT_CARD') {
    const digits = d.cardNumber.replace(/\s/g, '')
    if (!/^\d{12,19}$/.test(digits)) return 'Enter a valid card number'
    if (!d.cardHolderName.trim()) return 'Enter the name on the card'
    const m = d.expiry.match(/^(\d{2})\/(\d{2})$/)
    if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) return 'Enter expiry as MM/YY'
    const expiryEnd = new Date(2000 + Number(m[2]), Number(m[1]), 1)
    if (expiryEnd <= new Date()) return 'This card has expired'
    if (!/^\d{3,4}$/.test(d.cvv)) return 'Enter a valid CVV'
  }
  if (method === 'UPI' && !/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(d.upiId.trim())) return 'Enter a valid UPI ID (e.g. name@okbank)'
  if (method === 'NET_BANKING' && !d.bankName) return 'Choose your bank'
  return null
}

/** Builds the body for POST /payments/process. */
export const buildPaymentRequest = (order, method, d) => {
  const [mm, yy] = (d.expiry || '').split('/')
  return {
    orderId: order.id,
    amount: order.finalAmount,
    paymentMethod: method,
    cardNumber: d.cardNumber.replace(/\s/g, '') || undefined,
    cardHolderName: d.cardHolderName || undefined,
    expiryMonth: mm || undefined,
    expiryYear: yy ? `20${yy}` : undefined,
    cvv: d.cvv || undefined,
    upiId: d.upiId.trim() || undefined,
    bankName: d.bankName || undefined
  }
}

const formatCard = (v) => v.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')
const formatExpiry = (v) => {
  const digits = v.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

/** Method picker plus the detail fields for the chosen method. */
const PaymentDetailsForm = ({ method, onMethodChange, details, onDetailsChange, allowCod = true }) => {
  const set = (name, value) => onDetailsChange({ ...details, [name]: value })
  const methods = allowCod ? PAYMENT_METHODS : PAYMENT_METHODS.filter((m) => m.id !== 'CASH_ON_DELIVERY')
  const input = 'input'

  return (
    <div className="space-y-3">
      {methods.map((m) => (
        <div key={m.id} className={`rounded-2xl border-2 transition ${method === m.id ? 'border-brand-600 bg-brand-50/60' : 'border-ink-100 hover:border-ink-300'}`}>
          <label className="flex cursor-pointer items-center gap-4 p-4">
            <input type="radio" name="paymentMethod" checked={method === m.id} onChange={() => onMethodChange(m.id)} />
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-card">{m.icon}</span>
            <span>
              <span className="block font-semibold text-ink-900">{m.name}</span>
              <span className="text-xs text-ink-500">{m.description}</span>
            </span>
          </label>

          {method === m.id && (m.id === 'CREDIT_CARD' || m.id === 'DEBIT_CARD') && (
            <div className="px-4 pb-4 grid grid-cols-2 gap-3">
              <input className={`${input} col-span-2`} placeholder="Card number" aria-label="Card number" inputMode="numeric" autoComplete="cc-number"
                value={details.cardNumber} onChange={(e) => set('cardNumber', formatCard(e.target.value))} />
              <input className={`${input} col-span-2`} placeholder="Name on card" aria-label="Name on card" autoComplete="cc-name"
                value={details.cardHolderName} onChange={(e) => set('cardHolderName', e.target.value)} />
              <input className={input} placeholder="MM/YY" aria-label="Card expiry" inputMode="numeric" autoComplete="cc-exp"
                value={details.expiry} onChange={(e) => set('expiry', formatExpiry(e.target.value))} />
              <input className={input} placeholder="CVV" aria-label="CVV" type="password" inputMode="numeric" maxLength={4} autoComplete="cc-csc"
                value={details.cvv} onChange={(e) => set('cvv', e.target.value.replace(/\D/g, ''))} />
            </div>
          )}

          {method === m.id && m.id === 'UPI' && (
            <div className="px-4 pb-4">
              <input className={input} placeholder="yourname@okbank" aria-label="UPI ID" value={details.upiId} onChange={(e) => set('upiId', e.target.value)} />
            </div>
          )}

          {method === m.id && m.id === 'NET_BANKING' && (
            <div className="px-4 pb-4">
              <select aria-label="Bank" className={input} value={details.bankName} onChange={(e) => set('bankName', e.target.value)}>
                <option value="">Select your bank</option>
                {BANKS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          )}
        </div>
      ))}
      <p className="text-xs text-ink-500">Demo payments: no real money moves. Don't enter real card details. You approve the payment on the next page.</p>
    </div>
  )
}

export default PaymentDetailsForm
