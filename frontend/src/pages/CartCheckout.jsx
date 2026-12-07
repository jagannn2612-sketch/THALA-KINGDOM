import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Lottie from 'lottie-react'
import confetti from 'canvas-confetti'
import { CreditCard, FileText, Trash2, Truck } from 'lucide-react'
import api from '../api/client'
import checkmarkAnimation from '../assets/checkmarkLottie.json'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { formatINR } from '../utils/currency'

export default function CartCheckout() {
  const { user } = useAuth()
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart()
  const navigate = useNavigate()

  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY')
  const [shipping, setShipping] = useState({
    name: user ? `${user.first_name} ${user.last_name}`.trim() || user.username : '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    pincode: user?.pincode || '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successOrder, setSuccessOrder] = useState(null)

  const gst = Math.round(subtotal * 0.18)
  const shippingFee = subtotal >= 2999 || subtotal === 0 ? 0 : 149
  const total = subtotal + gst + shippingFee

  const triggerCelebration = () => {
    confetti({
      particleCount: 110,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#D4AF37', '#FBBF24', '#FFFFFF'],
    })
  }

  const handleCheckout = async (e) => {
    e.preventDefault()
    if (!user) {
      navigate('/auth')
      return
    }
    setError('')
    setLoading(true)
    try {
      const payload = {
        items: items.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
          size: i.size,
        })),
        payment_method: paymentMethod,
        shipping,
      }
      const { data } = await api.post('/orders/checkout/', payload)

      if (paymentMethod === 'RAZORPAY' && data.razorpay) {
        if (data.razorpay.mock_mode || !window.Razorpay) {
          const verified = await api.post('/orders/verify-payment/', {
            order_id: data.order.id,
            razorpay_order_id: data.razorpay.razorpay_order_id,
            razorpay_payment_id: `pay_mock_${Date.now()}`,
            razorpay_signature: 'mock_sig',
          })
          setSuccessOrder(verified.data)
          clearCart()
          triggerCelebration()
        } else {
          const options = {
            key: data.razorpay.key_id,
            amount: data.razorpay.amount,
            currency: 'INR',
            name: 'THALA KINGDOM',
            description: `Order ${data.order.order_number}`,
            order_id: data.razorpay.razorpay_order_id,
            handler: async (response) => {
              const verified = await api.post('/orders/verify-payment/', {
                order_id: data.order.id,
                ...response,
              })
              setSuccessOrder(verified.data)
              clearCart()
              triggerCelebration()
            },
            theme: { color: '#D4AF37' },
          }
          const rzp = new window.Razorpay(options)
          rzp.open()
        }
      } else {
        setSuccessOrder(data.order)
        clearCart()
        triggerCelebration()
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Checkout failed. Please check your details.')
    } finally {
      setLoading(false)
    }
  }

  if (successOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto w-32">
          <Lottie animationData={checkmarkAnimation} loop={false} />
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold text-gold-400">ORDER CONFIRMED!</h1>
        <p className="mt-2 text-sm text-zinc-300">
          Order <span className="font-bold text-white">{successOrder.order_number}</span> has been placed.
        </p>
        <p className="mt-1 text-lg font-bold text-white">Total Paid: {formatINR(successOrder.total_inr)}</p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            to={`/invoice/${successOrder.id}`}
            className="gpu-btn inline-flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-3 text-sm font-bold text-black hover:bg-gold-400"
          >
            <FileText className="h-4 w-4" /> View GST Invoice
          </Link>
          <Link
            to="/dashboard"
            className="gpu-btn rounded-xl border border-zinc-700 bg-charcoal px-6 py-3 text-sm font-bold text-white hover:border-gold-500"
          >
            Track Order
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-white">YOUR CART &amp; CHECKOUT</h1>

      {items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-zinc-800 bg-charcoal p-12 text-center">
          <p className="text-lg font-semibold text-white">Your cart is empty</p>
          <Link
            to="/shop"
            className="gpu-btn mt-4 inline-block rounded-full bg-gold-500 px-6 py-2.5 text-sm font-bold text-black"
          >
            Explore Pro Gear
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div
                key={`${item.product.id}-${item.size}`}
                className="flex items-center gap-4 rounded-2xl border border-zinc-800 bg-charcoal p-4"
              >
                <img
                  src={item.product.image_url}
                  alt={item.product.name}
                  className="h-20 w-20 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-white">{item.product.name}</h3>
                  <p className="text-xs text-zinc-400">Size: {item.size}</p>
                  <p className="mt-1 font-bold text-gold-400">
                    {formatINR(item.product.effective_price_inr || item.product.price_inr)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={item.product.stock}
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.product.id, item.size, Number(e.target.value))}
                    className="w-16 rounded-lg border border-zinc-700 bg-obsidian px-2 py-1 text-center text-sm text-white"
                  />
                  <button
                    onClick={() => removeFromCart(item.product.id, item.size)}
                    className="p-2 text-zinc-400 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout Form */}
          <form onSubmit={handleCheckout} className="rounded-2xl border border-zinc-800 bg-charcoal p-6">
            <h2 className="font-display text-xl font-bold text-white">SHIPPING &amp; PAYMENT</h2>
            <div className="mt-4 space-y-3">
              {['name', 'phone', 'address', 'city', 'state', 'pincode'].map((field) => (
                <input
                  key={field}
                  required
                  placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                  value={shipping[field]}
                  onChange={(e) => setShipping({ ...shipping, [field]: e.target.value })}
                  className="w-full rounded-xl border border-zinc-800 bg-obsidian px-3.5 py-2.5 text-sm text-white focus:border-gold-500 focus:outline-none"
                />
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('RAZORPAY')}
                className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-xs font-bold ${
                  paymentMethod === 'RAZORPAY'
                    ? 'border-gold-500 bg-gold-500/10 text-gold-400'
                    : 'border-zinc-800 text-zinc-400'
                }`}
              >
                <CreditCard className="h-4 w-4" /> Razorpay
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-xs font-bold ${
                  paymentMethod === 'COD'
                    ? 'border-gold-500 bg-gold-500/10 text-gold-400'
                    : 'border-zinc-800 text-zinc-400'
                }`}
              >
                <Truck className="h-4 w-4" /> Cash on Delivery
              </button>
            </div>

            <div className="mt-6 space-y-2 border-t border-zinc-800 pt-4 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>GST (18%)</span>
                <span>{formatINR(gst)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-zinc-800 pt-2 text-base font-bold text-white">
                <span>Total</span>
                <span className="text-gold-400">{formatINR(total)}</span>
              </div>
            </div>

            {error && <p className="mt-3 text-xs text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="gpu-btn mt-5 w-full rounded-xl bg-gold-500 py-3.5 text-sm font-bold text-black hover:bg-gold-400 disabled:opacity-50"
            >
              {loading ? 'Processing...' : `Place Order (${formatINR(total)})`}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
