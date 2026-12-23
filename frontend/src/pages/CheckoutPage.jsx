import React, { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { createOrder } from '../redux/slices/orderSlice'
import { clearCartState, fetchCart } from '../redux/slices/cartSlice'
import AddressForm from '../components/Checkout/AddressForm'
import OrderSummary, { DELIVERY_OPTIONS, calcShipping } from '../components/Checkout/OrderSummary'
import PaymentDetailsForm, {
  PAYMENT_METHODS, emptyPaymentDetails, validatePaymentDetails, buildPaymentRequest
} from '../components/Payment/PaymentDetailsForm'
import paymentService from '../services/paymentService'
import { errorMessage } from '../services/api'
import { formatCurrency } from '../utils/formatters'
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

  useEffect(() => {
    dispatch(fetchCart())
  }, [dispatch])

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
      await paymentService.processPayment(buildPaymentRequest(order, paymentMethod, paymentDetails))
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
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Link to="/products" className="bg-blue-600 text-white px-6 py-2 rounded-lg">Continue Shopping</Link>
      </div>
    )
  }

  const methodName = PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.name
  const delivery = DELIVERY_OPTIONS.find((o) => o.id === deliveryPreference)

  return (
    <div className="container mx-auto px-4 py-8 bg-gray-50 min-h-screen">
      <h2 className="text-3xl font-bold text-gray-800 mb-8">Checkout</h2>

      <div className="flex flex-wrap items-center gap-y-2 mb-8">
        {steps.map((step, i) => (
          <div key={step} className="flex items-center">
            <button type="button" disabled={i + 1 > currentStep} onClick={() => setCurrentStep(i + 1)}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                currentStep > i + 1 ? 'bg-green-500 text-white' : currentStep === i + 1 ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
              {currentStep > i + 1 ? '✓' : i + 1}
            </button>
            <span className="ml-2 text-sm font-medium">{step}</span>
            {i < steps.length - 1 && <div className="w-10 md:w-16 h-0.5 mx-2 bg-gray-300" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {currentStep === 1 && (
            <>
              <AddressForm selectedAddress={selectedAddress} onSelectAddress={setSelectedAddress} />
              <button onClick={() => (selectedAddress ? setCurrentStep(2) : toast.error('Add or select an address'))}
                className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600">
                Deliver Here
              </button>
            </>
          )}

          {currentStep === 2 && (
            <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
              <h3 className="text-xl font-bold">Delivery Options</h3>
              {DELIVERY_OPTIONS.map((o) => (
                <label key={o.id} className={`flex items-center justify-between border rounded-lg p-4 cursor-pointer ${deliveryPreference === o.id ? 'border-blue-500 bg-blue-50' : ''}`}>
                  <span className="flex items-center">
                    <input type="radio" checked={deliveryPreference === o.id} onChange={() => setDeliveryPreference(o.id)} className="mr-3" />
                    <span><span className="font-semibold block">{o.name}</span><span className="text-xs text-gray-500">{o.eta}</span></span>
                  </span>
                  <span className="text-sm">{o.extra ? `+${formatCurrency(o.extra)}` : 'No extra charge'}</span>
                </label>
              ))}
              <label className="flex items-center">
                <input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} className="mr-2" /> Gift wrap this order (free)
              </label>
              {giftWrap && (
                <input value={giftMessage} onChange={(e) => setGiftMessage(e.target.value)} maxLength={200}
                  placeholder="Gift message (optional)" className="w-full px-3 py-2 border rounded-lg" />
              )}
              <textarea value={orderNotes} onChange={(e) => setOrderNotes(e.target.value)} maxLength={300} rows={2}
                placeholder="Delivery instructions (optional)" className="w-full px-3 py-2 border rounded-lg" />
              <div className="flex gap-3">
                <button onClick={() => setCurrentStep(1)} className="px-6 py-2 border rounded-lg">Back</button>
                <button onClick={() => setCurrentStep(3)} className="flex-1 bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600">Continue</button>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold mb-4">Payment Method</h3>
              <PaymentDetailsForm method={paymentMethod} onMethodChange={setPaymentMethod}
                details={paymentDetails} onDetailsChange={setPaymentDetails} />
              <div className="flex gap-3 mt-6">
                <button onClick={() => setCurrentStep(2)} className="px-6 py-2 border rounded-lg">Back</button>
                <button onClick={goToReview} className="flex-1 bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600">Continue</button>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold mb-4">Review Your Order</h3>
              <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm">
                <dt className="text-gray-500">Deliver to</dt>
                <dd>
                  <span className="font-medium">{selectedAddress?.fullName}</span>, {selectedAddress?.streetAddress}, {selectedAddress?.city},{' '}
                  {selectedAddress?.state} - {selectedAddress?.pincode}
                </dd>
                <dt className="text-gray-500">Delivery</dt><dd>{delivery?.name} ({delivery?.eta}){giftWrap ? ', gift wrapped' : ''}</dd>
                <dt className="text-gray-500">Payment</dt><dd>{methodName}</dd>
                <dt className="text-gray-500">Items</dt><dd>{items.length}</dd>
                <dt className="text-gray-500">Total</dt><dd className="font-bold">{formatCurrency(payable)}</dd>
              </dl>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setCurrentStep(3)} className="px-6 py-2 border rounded-lg">Back</button>
                <button onClick={handlePlaceOrder} disabled={placing}
                  className="flex-1 bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 disabled:opacity-60">
                  {placing ? 'Processing...' : paymentMethod === 'CASH_ON_DELIVERY'
                    ? `Place Order · ${formatCurrency(payable)}` : `Pay ${formatCurrency(payable)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <OrderSummary deliveryPreference={deliveryPreference} giftWrap={giftWrap} />
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
