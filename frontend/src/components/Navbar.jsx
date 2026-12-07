import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Crown, Heart, LayoutDashboard, LogOut, Search, ShoppingBag, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(`/shop?search=${encodeURIComponent(query.trim())}`)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gold-500/20 bg-obsidian/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 text-black shadow-lg shadow-gold-500/20">
            <Crown className="h-6 w-6" />
          </div>
          <div>
            <span className="block font-display text-lg font-bold tracking-wider text-white">
              THALA <span className="text-gold-500">KINGDOM</span>
            </span>
            <span className="block text-[10px] font-semibold tracking-[0.25em] text-zinc-400">
              RULE THE GAME
            </span>
          </div>
        </Link>

        <form onSubmit={handleSearch} className="hidden flex-1 max-w-md md:flex">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cricket bats, footballs, shoes..."
              className="w-full rounded-full border border-zinc-800 bg-charcoal py-2 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:border-gold-500 focus:outline-none"
            />
          </div>
        </form>

        <nav className="flex items-center gap-4">
          <Link to="/shop" className="text-sm font-medium text-zinc-300 hover:text-gold-400 transition-colors">
            Shop
          </Link>
          <Link to="/cart" className="relative flex items-center gap-1.5 rounded-full border border-zinc-800 bg-charcoal px-3.5 py-2 text-sm font-medium hover:border-gold-500/50">
            <ShoppingBag className="h-4 w-4 text-gold-500" />
            <span className="hidden sm:inline">Cart</span>
            {count > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold-500 text-xs font-bold text-black">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/dashboard"
                className="gpu-btn flex items-center gap-1.5 rounded-full bg-gold-500 px-3.5 py-2 text-xs font-bold text-black hover:bg-gold-400"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>{user.role.replace('_', ' ')}</span>
              </Link>
              <button
                onClick={() => {
                  logout()
                  navigate('/')
                }}
                title="Logout"
                className="rounded-full border border-zinc-800 p-2 text-zinc-400 hover:border-red-500/50 hover:text-red-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="gpu-btn flex items-center gap-1.5 rounded-full bg-gold-500 px-4 py-2 text-sm font-bold text-black hover:bg-gold-400"
            >
              <User className="h-4 w-4" />
              <span>Login</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
