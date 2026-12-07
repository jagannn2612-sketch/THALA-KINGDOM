import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import api from '../api/client'
import ProductCard from '../components/ProductCard'

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  const category = searchParams.get('category') || 'all'
  const search = searchParams.get('search') || ''
  const sort = searchParams.get('sort') || ''

  useEffect(() => {
    api.get('/catalog/categories/').then((res) => setCategories(res.data)).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (category && category !== 'all') params.set('category', category)
    if (search) params.set('search', search)
    if (sort) params.set('sort', sort)

    api
      .get(`/catalog/products/?${params.toString()}`)
      .then((res) => setProducts(res.data))
      .finally(() => setLoading(false))
  }, [category, search, sort])

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams)
    if (!val || val === 'all') next.delete(key)
    else next.set(key, val)
    setSearchParams(next)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">THALA KINGDOM STORE</h1>
          <p className="text-sm text-zinc-400">Premium sports equipment &amp; apparel in ₹ INR</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => updateParam('search', e.target.value)}
              placeholder="Search products..."
              className="rounded-xl border border-zinc-800 bg-charcoal py-2 pl-9 pr-4 text-sm text-white focus:border-gold-500 focus:outline-none"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="rounded-xl border border-zinc-800 bg-charcoal px-3 py-2 text-sm text-white focus:border-gold-500 focus:outline-none"
          >
            <option value="">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest First</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="mb-8 flex flex-wrap gap-2">
        <button
          onClick={() => updateParam('category', 'all')}
          className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
            category === 'all'
              ? 'bg-gold-500 text-black'
              : 'border border-zinc-800 bg-charcoal text-zinc-300 hover:border-gold-500/50'
          }`}
        >
          All Sports
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => updateParam('category', cat.slug)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
              category === cat.slug
                ? 'bg-gold-500 text-black'
                : 'border border-zinc-800 bg-charcoal text-zinc-300 hover:border-gold-500/50'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-charcoal" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-charcoal p-12 text-center">
          <p className="text-lg font-semibold text-white">No products found</p>
          <p className="mt-1 text-sm text-zinc-400">Try clearing your search or category filter.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      )}
    </div>
  )
}
