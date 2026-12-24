import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { FiAlertCircle, FiClock, FiInfo, FiLock } from 'react-icons/fi'
import toast from 'react-hot-toast'
import paymentService from '../services/paymentService'
import { errorMessage } from '../services/api'
import Loader from '../components/Common/Loader'
import { Alert, Button, Field } from '../components/ui'
import { formatCurrency, formatPaymentMethod } from '../utils/formatters'

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

/**
 * Stands in for the bank or UPI app: the order is paid only when the customer approves it here.
 * The rules (time limit, OTP, who may approve) are enforced by the backend's PaymentService.
 */
const DemoPaymentPage = () => {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [payment, setPayment] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [secondsLeft, setSecondsLeft] = useState(null)
  const [otp, setOtp] = useState('')
  const [otpError, setOtpError] = useState(null)
  const [busy, setBusy] = useState(null)
  const deadline = useRef(0)

  const show = useCallback((p) => {
    if (p.status === 'COMPLETED') {
      navigate(`/order/${orderId}?placed=1`, { replace: true })
      return
    }
    // Count towards a fixed moment, so a sleeping tab doesn't fall behind. The backend sends whole
    // seconds rounded down; the extra one keeps this timer from ending before the real limit.
    const seconds = p.secondsLeft == null ? 0 : p.secondsLeft + 1
    deadline.current = Date.now() + seconds * 1000
    setSecondsLeft(seconds)
    setPayment(p)
  }, [navigate, orderId])

  useEffect(() => {
    paymentService.getPaymentByOrder(orderId).then(show).catch((e) => setLoadError(errorMessage(e, 'Payment not found')))
  }, [orderId, show])

  const waiting = payment?.status === 'PENDING'
  useEffect(() => {
    if (!waiting) return undefined
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))
      setSecondsLeft(left)
      if (left === 0) {
        clearInterval(timer)
        // Tells the backend straight away; it closes the payment by itself too
        paymentService.cancelPayment(orderId).then(show)
          .catch(() => paymentService.getPaymentByOrder(orderId).then(show).catch(() => {}))
      }
    }, 500)
    return () => clearInterval(timer)
  }, [waiting, orderId, show])

  const approve = async (e) => {
    e?.preventDefault()
    setBusy('approve')
    setOtpError(null)
    try {
      await paymentService.approvePayment(orderId, otp || undefined)
      toast.success('Payment successful! Your order is confirmed.')
      navigate(`/order/${orderId}?placed=1`, { replace: true })
    } catch (error) {
      const message = errorMessage(error, 'Payment failed')
      if (payment.demoOtp) setOtpError(message)
      else toast.error(message)
      setBusy(null)
      paymentService.getPaymentByOrder(orderId).then(show).catch(() => {})
    }
  }

  const cancel = async () => {
    setBusy('cancel')
    try {
      await paymentService.cancelPayment(orderId)
      toast('Payment cancelled. You can pay later from this page.')
      navigate(`/order/${orderId}`, { replace: true })
    } catch (error) {
      toast.error(errorMessage(error, 'Could not cancel the payment'))
      setBusy(null)
    }
  }

  if (loadError) {
    return (
      <div className="container max-w-lg py-12">
        <Alert>{loadError}</Alert>
        <Button to="/orders" className="mt-5">My orders</Button>
      </div>
    )
  }
  if (!payment) return <Loader />

  const isUpi = payment.paymentMethod === 'UPI'
  const cancelButton = <Button variant="secondary" size="lg" onClick={cancel} loading={busy === 'cancel'} disabled={!!busy}>Cancel</Button>

  return (
    <div className="container max-w-lg py-8 sm:py-12">
      <div className="card overflow-hidden">
        <p className="flex items-center justify-center gap-2 bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-900">
          <FiInfo className="shrink-0" aria-hidden="true" /> Demo payment, no real money moves
        </p>
        <div className="p-5 sm:p-8">
          <div className="flex items-start justify-between gap-4 border-b border-ink-100 pb-5">
            <div className="min-w-0">
              <h1 className="text-xl font-extrabold">{isUpi ? 'Pay with UPI' : `${formatPaymentMethod(payment.paymentMethod)} payment`}</h1>
              <p className="mt-1 break-all text-sm text-ink-500">Order {payment.orderNumber}</p>
            </div>
            <p className="shrink-0 font-display text-2xl font-extrabold text-ink-900">{formatCurrency(payment.amount)}</p>
          </div>

          {!waiting ? (
            <div className="py-8 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-700"><FiAlertCircle size={26} aria-hidden="true" /></span>
              <h2 className="mt-4 text-lg font-bold">Payment not completed</h2>
              <p className="mt-1 text-sm text-ink-500">{payment.gatewayResponse}. Your order is saved and you were not charged.</p>
              <Button to={`/order/${orderId}?payment=failed`} size="lg" className="mt-6">Try again</Button>
            </div>
          ) : (
            <>
              <p className={`mt-5 flex items-center justify-center gap-2 text-sm font-medium ${secondsLeft <= 60 ? 'text-red-700' : 'text-ink-700'}`} role="timer">
                <FiClock aria-hidden="true" /> Approve within <strong className="tabular-nums">{clock(secondsLeft)}</strong>
              </p>
              {isUpi ? (
                <>
                  {/* Plain text on purpose, not a upi:// link: scanning it can never start a real payment */}
                  <div className="mx-auto mt-5 w-fit rounded-2xl border border-ink-100 bg-white p-4">
                    <QRCodeSVG value={`SHOPKART-DEMO:${payment.orderNumber}`} size={196} fgColor="#171523" title="Demo QR code" className="block" />
                  </div>
                  <p className="mt-4 text-center text-sm text-ink-500">This demo code can't be paid from a UPI app. Approve below, as you would on your phone.</p>
                  <div className="mt-6 flex gap-3">
                    {cancelButton}
                    <Button size="lg" className="flex-1" onClick={approve} loading={busy === 'approve'} disabled={!!busy || secondsLeft === 0}>Approve {formatCurrency(payment.amount)}</Button>
                  </div>
                </>
              ) : (
                <form onSubmit={approve} className="mt-5">
                  <Alert tone="info">Demo bank page. A real bank would text you a code. Here your OTP is <strong className="font-mono">{payment.demoOtp}</strong>.</Alert>
                  <Field label="One-time password (OTP)" className="mt-5">
                    <input value={otp} onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setOtpError(null) }}
                      inputMode="numeric" autoComplete="one-time-code" autoFocus required pattern="[0-9]{6}" title="6-digit OTP" aria-invalid={!!otpError}
                      className="input text-center font-mono text-xl tracking-[.4em]" />
                  </Field>
                  {otpError && <p role="alert" className="mt-1.5 text-sm font-medium text-red-700">{otpError}</p>}
                  <div className="mt-6 flex gap-3">
                    {cancelButton}
                    <Button type="submit" size="lg" className="flex-1" icon={<FiLock />} loading={busy === 'approve'} disabled={!!busy || secondsLeft === 0}>Approve {formatCurrency(payment.amount)}</Button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default DemoPaymentPage
