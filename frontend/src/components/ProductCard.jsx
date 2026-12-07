import { Link } from 'react-router-dom'
import { ShoppingBag, Star } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { formatINR } from '../utils/currency'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const hasDiscount =
    product.discount_price_inr && Number(product.discount_price_inr) < Number(product.price_inr)

  return (
    <div
      data-aos="fade-up"
      className="gpu-card group flex flex-col overflow-hidden rounded-2xl border border-zinc-800/80 bg-charcoal"
    >
      <Link to={`/product/${product.slug}`} className="relative aspect-[4/3] overflow-hidden bg-zinc-900">
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 will-change-transform group-hover:scale-105"
        />
        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-gold-500 px-2.5 py-1 text-[11px] font-bold text-black">
            SAVE {Math.round(((product.price_inr - product.discount_price_inr) / product.price_inr) * 100)}%
          </span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-red-600/90 px-2.5 py-1 text-[10px] font-bold text-white">
            Only {product.stock} left
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span className="uppercase tracking-wider text-gold-500">{product.category_name}</span>
          <span className="flex items-center gap-1 text-gold-400">
            <Star className="h-3.5 w-3.5 fill-gold-400" />
            {product.average_rating || 4.8}
          </span>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-1.5 line-clamp-2 text-base font-semibold text-white hover:text-gold-400"
        >
          {product.name}
        </Link>

        <div className="mt-auto flex items-center justify-between pt-4">
          <div>
            <span className="text-lg font-bold text-white">
              {formatINR(product.effective_price_inr || product.price_inr)}
            </span>
            {hasDiscount && (
              <span className="ml-2 text-xs text-zinc-500 line-through">
                {formatINR(product.price_inr)}
              </span>
            )}
          </div>
          <button
            onClick={() => addToCart(product, 1)}
            disabled={product.stock <= 0}
            className="gpu-btn flex items-center gap-1.5 rounded-xl bg-gold-500 px-3 py-2 text-xs font-bold text-black hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{product.stock > 0 ? 'Add' : 'Sold Out'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
