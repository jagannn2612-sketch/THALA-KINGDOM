import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Heart, ShoppingBag, Star } from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { formatINR } from '../utils/currency'

export default function ProductDetail() {
  const { slug } = useParams()
  const { user } = useAuth()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [selectedSize, setSelectedSize] = useState('')
  const [qty, setQty] = useState(1)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [msg, setMsg] = useState('')

  const loadProduct = () => {
    api.get(`/catalog/products/${slug}/`).then((res) => {
      setProduct(res.data)
      if (res.data.sizes?.length) setSelectedSize(res.data.sizes[0])
    })
  }

  useEffect(() => {
    loadProduct()
  }, [slug])

  const handleWishlist = async () => {
    if (!user) return setMsg('Please login to save to wishlist.')
    await api.post('/catalog/wishlist/', { product: product.id })
    setMsg('Wishlist updated!')
  }

  const handleReview = async (e) => {
    e.preventDefault()
    if (!user) return setMsg('Please login to submit a review.')
    await api.post(`/catalog/products/${product.id}/reviews/`, {
      rating,
      title: 'Verified Review',
      comment,
    })
    setComment('')
    setMsg('Review submitted!')
    loadProduct()
  }

  if (!product) {
    return <div className="mx-auto max-w-7xl px-4 py-16 text-center text-zinc-400">Loading...</div>
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-charcoal">
          <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-gold-500">
            {product.category_name} • SKU: {product.sku}
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white md:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-3">
            <span className="flex items-center gap-1 text-gold-400">
              <Star className="h-4 w-4 fill-gold-400" /> {product.average_rating}
            </span>
            <span className="text-sm text-zinc-400">({product.review_count} reviews)</span>
            <span className="text-sm text-emerald-400">
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-white">
              {formatINR(product.effective_price_inr)}
            </span>
            {product.discount_price_inr && (
              <span className="text-lg text-zinc-500 line-through">
                {formatINR(product.price_inr)}
              </span>
            )}
            <span className="text-xs text-zinc-400">(Inclusive of all taxes)</span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-zinc-300">{product.description}</p>

          {product.sizes?.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
                Select Size / Variant
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`rounded-xl px-4 py-2 text-xs font-bold ${
                      selectedSize === s
                        ? 'bg-gold-500 text-black'
                        : 'border border-zinc-800 bg-charcoal text-zinc-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <input
              type="number"
              min={1}
              max={product.stock}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
              className="w-20 rounded-xl border border-zinc-800 bg-charcoal px-3 py-3 text-center text-sm text-white"
            />
            <button
              onClick={() => addToCart(product, qty, selectedSize)}
              disabled={product.stock <= 0}
              className="gpu-btn flex flex-1 items-center justify-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 text-sm font-bold text-black hover:bg-gold-400 disabled:opacity-40"
            >
              <ShoppingBag className="h-4 w-4" /> Add to Cart
            </button>
            <button
              onClick={handleWishlist}
              className="gpu-btn rounded-xl border border-zinc-800 bg-charcoal p-3.5 text-gold-400 hover:border-gold-500"
            >
              <Heart className="h-5 w-5" />
            </button>
          </div>
          {msg && <p className="mt-3 text-sm text-gold-400">{msg}</p>}
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-16 border-t border-zinc-800 pt-10">
        <h2 className="font-display text-2xl font-bold text-white">CUSTOMER REVIEWS</h2>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div className="space-y-4">
            {product.reviews?.length ? (
              product.reviews.map((rev) => (
                <div key={rev.id} className="rounded-2xl border border-zinc-800 bg-charcoal p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{rev.full_name}</span>
                    <span className="text-xs text-gold-400">{rev.rating} ★</span>
                  </div>
                  <p className="mt-2 text-sm text-zinc-300">{rev.comment}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-zinc-400">No reviews yet. Be the first to review!</p>
            )}
          </div>

          <form onSubmit={handleReview} className="rounded-2xl border border-zinc-800 bg-charcoal p-6">
            <h3 className="text-base font-bold text-white">Write a Review</h3>
            <div className="mt-3">
              <label className="text-xs text-zinc-400">Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-zinc-800 bg-obsidian px-3 py-2 text-sm text-white"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>{r} Stars</option>
                ))}
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience..."
              className="mt-3 w-full rounded-xl border border-zinc-800 bg-obsidian p-3 text-sm text-white"
            />
            <button
              type="submit"
              className="gpu-btn mt-4 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-black hover:bg-gold-400"
            >
              Submit Review
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
