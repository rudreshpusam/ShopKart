import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { createOrder } from '../redux/slices/orderSlice'
import { clearCartState, fetchCart } from '../redux/slices/cartSlice'
import AddressForm from '../components/Checkout/AddressForm'
import OrderSummary, { DELIVERY_OPTIONS, calcShipping } from '../components/Checkout/OrderSummary'
import PaymentDetailsForm, {
  PAYMENT_METHODS, emptyPaymentDetails, validatePaymentDetails, buildPaymentRequest
} from '../components/Payment/PaymentDetailsForm'
import orderService from '../services/orderService'
import paymentService from '../services/paymentService'
import { errorMessage } from '../services/api'
import { formatCurrency, formatDeliveryDay } from '../utils/formatters'
import { Button, EmptyState, Field, PageHeader } from '../components/ui'
import { FiArrowLeft, FiCheck, FiShoppingBag } from 'react-icons/fi'
import toast from 'react-hot-toast'

const steps = ['Address', 'Delivery', 'Payment', 'Review']

const CheckoutPage = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items, totalAmount, discount, finalAmount } = useSelector((state) => state.cart)
  const [selectedAddress, setSelectedAddress] = useState(null)
  const [deliveryPreference, setDeliveryPreference] = useState('STANDARD')
  const [giftWrap, setGiftWrap] = useState(false)
  const [giftMessage, setGiftMessage] = useState('')
  const [orderNotes, setOrderNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('UPI')
  const [paymentDetails, setPaymentDetails] = useState(emptyPaymentDetails)
  const [placing, setPlacing] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [deliveryDates, setDeliveryDates] = useState({})

  useEffect(() => {
    dispatch(fetchCart())
  }, [dispatch])

  // Refreshed on every step, so a page left open past the same-day cutoff doesn't promise an old date
  useEffect(() => {
    orderService.getDeliveryEstimates().then(setDeliveryDates).catch(() => {})
  }, [currentStep])

  const afterDiscount = finalAmount ?? totalAmount - discount
  const payable = afterDiscount + calcShipping(afterDiscount, deliveryPreference)

  const goToReview = () => {
    const problem = validatePaymentDetails(paymentMethod, paymentDetails)
    if (problem) {
      toast.error(problem)
      return
    }
    setCurrentStep(4)
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error('Please select a delivery address')
      setCurrentStep(1)
      return
    }
    setPlacing(true)
    let order
    try {
      order = await dispatch(createOrder({
        shippingAddressId: selectedAddress.id,
        paymentMethod,
        deliveryPreference,
        giftWrap,
        giftMessage: giftWrap ? giftMessage : undefined,
        orderNotes: orderNotes || undefined
      })).unwrap()
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Failed to place order')
      setPlacing(false)
      return
    }

    // The order exists and the cart is now empty on the server
    dispatch(clearCartState())

    if (paymentMethod === 'CASH_ON_DELIVERY') {
      toast.success('Order placed successfully!')
      navigate(`/order/${order.id}?placed=1`, { replace: true })
      return
    }

    try {
      const payment = await paymentService.processPayment(buildPaymentRequest(order, paymentMethod, paymentDetails))
      if (payment.status === 'PENDING') {
        navigate(`/pay/${order.id}`, { replace: true })
        return
      }
      toast.success('Payment successful! Your order is confirmed.')
      navigate(`/order/${order.id}?placed=1`, { replace: true })
    } catch (error) {
      toast.error(`${errorMessage(error, 'Payment failed')}. You can retry the payment from the order page.`, { duration: 6000 })
      navigate(`/order/${order.id}?payment=failed`, { replace: true })
    } finally {
      setPlacing(false)
    }
  }

  if (!items || items.length === 0) {
    return (
      <div className="container py-12">
        <EmptyState icon={<FiShoppingBag />} title="Your cart is empty" text="Add something to your cart to check out."><Button to="/products">Continue shopping</Button></EmptyState>
      </div>
    )
  }

  const methodName = PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.name
  const etaOf = (option) => (deliveryDates[option.id] ? `Delivery by ${formatDeliveryDay(deliveryDates[option.id])}` : option.eta)
  const delivery = DELIVERY_OPTIONS.find((o) => o.id === deliveryPreference)
  const backTo = (step) => <Button variant="secondary" size="lg" onClick={() => setCurrentStep(step)} icon={<FiArrowLeft />}>Back</Button>
  const review = [
    ['Deliver to', `${selectedAddress?.fullName}, ${selectedAddress?.streetAddress}, ${selectedAddress?.city}, ${selectedAddress?.state} - ${selectedAddress?.pincode}`, 1],
    ['Delivery', `${delivery?.name} (${etaOf(delivery)})${giftWrap ? ', gift wrapped' : ''}`, 2],
    ['Payment', methodName, 3]
  ]

  return (
    <div className="container py-8 sm:py-10">
      <PageHeader title="Checkout" />

      <ol className="mb-8 flex items-center" aria-label="Checkout steps">
        {steps.map((step, i) => {
          const done = currentStep > i + 1
          const active = currentStep === i + 1
          return (
            <li key={step} className={`flex items-center ${i < steps.length - 1 ? 'flex-1' : ''}`} aria-current={active ? 'step' : undefined}>
              <button type="button" disabled={i + 1 > currentStep} onClick={() => setCurrentStep(i + 1)} className="flex flex-col items-center gap-1.5 rounded-lg sm:flex-row sm:gap-3">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold transition ${done ? 'bg-emerald-600 text-white' : active ? 'bg-brand-600 text-white ring-4 ring-brand-100' : 'bg-ink-100 text-ink-500'}`}>
                  {done ? <FiCheck strokeWidth={3} /> : i + 1}
                </span>
                <span className={`text-xs font-semibold sm:text-sm ${active || done ? 'text-ink-900' : 'text-ink-500'}`}>{step}</span>
              </button>
              {i < steps.length - 1 && <span className={`mx-2 mb-5 h-0.5 flex-1 rounded-full sm:mx-4 sm:mb-0 ${done ? 'bg-emerald-600' : 'bg-ink-200'}`} aria-hidden="true" />}
            </li>
          )
        })}
      </ol>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
        <div key={currentStep} className="card animate-fade-up p-5 sm:p-7">
          {currentStep === 1 && (
            <>
              <AddressForm selectedAddress={selectedAddress} onSelectAddress={setSelectedAddress} />
              <Button size="lg" className="mt-6 w-full" onClick={() => (selectedAddress ? setCurrentStep(2) : toast.error('Add or select an address'))}>Deliver here</Button>
            </>
          )}

          {currentStep === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold sm:text-xl">Delivery options</h2>
              <div className="space-y-3">
                {DELIVERY_OPTIONS.map((o) => (
                  <label key={o.id} className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition ${deliveryPreference === o.id ? 'border-brand-600 bg-brand-50/60' : 'border-ink-100 hover:border-ink-300'}`}>
                    <input type="radio" name="delivery" checked={deliveryPreference === o.id} onChange={() => setDeliveryPreference(o.id)} />
                    <span className="flex-1"><span className="block font-semibold text-ink-900">{o.name}</span><span className="text-xs text-ink-500">{etaOf(o)}</span></span>
                    <span className="text-sm font-medium text-ink-700">{o.extra ? `+${formatCurrency(o.extra)}` : 'No extra charge'}</span>
                  </label>
                ))}
              </div>
              <label className="flex min-h-[2.75rem] cursor-pointer items-center gap-3 text-sm font-medium text-ink-800">
                <input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} /> Gift wrap this order (free)
              </label>
              {giftWrap && <Field label="Gift message (optional)"><input value={giftMessage} onChange={(e) => setGiftMessage(e.target.value)} maxLength={200} className="input" /></Field>}
              <Field label="Delivery instructions (optional)"><textarea value={orderNotes} onChange={(e) => setOrderNotes(e.target.value)} maxLength={300} rows={2} placeholder="e.g. Leave with the security guard" className="input" /></Field>
              <div className="flex gap-3">{backTo(1)}<Button size="lg" className="flex-1" onClick={() => setCurrentStep(3)}>Continue</Button></div>
            </div>
          )}

          {currentStep === 3 && (
            <>
              <h2 className="mb-5 text-lg font-bold sm:text-xl">Payment method</h2>
              <PaymentDetailsForm method={paymentMethod} onMethodChange={setPaymentMethod} details={paymentDetails} onDetailsChange={setPaymentDetails} />
              <div className="mt-6 flex gap-3">{backTo(2)}<Button size="lg" className="flex-1" onClick={goToReview}>Continue</Button></div>
            </>
          )}

          {currentStep === 4 && (
            <>
              <h2 className="mb-3 text-lg font-bold sm:text-xl">Review your order</h2>
              <dl className="divide-y divide-ink-100 text-sm">
                {review.map(([label, value, step]) => (
                  <div key={label} className="flex items-start gap-4 py-4">
                    <div className="min-w-0 flex-1"><dt className="text-ink-500">{label}</dt><dd className="mt-0.5 font-medium text-ink-900">{value}</dd></div>
                    <button type="button" onClick={() => setCurrentStep(step)} className="link" aria-label={`Change ${label.toLowerCase()}`}>Change</button>
                  </div>
                ))}
                <div className="flex justify-between py-4"><dt className="text-ink-500">Items</dt><dd className="font-medium text-ink-900">{items.length}</dd></div>
              </dl>
              <div className="mt-4 flex gap-3">
                {backTo(3)}
                <Button size="lg" className="flex-1" onClick={handlePlaceOrder} loading={placing}>
                  {placing ? 'Processing...' : paymentMethod === 'CASH_ON_DELIVERY' ? `Place order · ${formatCurrency(payable)}` : `Pay ${formatCurrency(payable)}`}
                </Button>
              </div>
            </>
          )}
        </div>
        <OrderSummary deliveryPreference={deliveryPreference} giftWrap={giftWrap} />
      </div>
    </div>
  )
}

export default CheckoutPage
