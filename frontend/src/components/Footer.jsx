import { Crown } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800/80 bg-charcoal py-12 text-zinc-400">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-white">
            <Crown className="h-5 w-5 text-gold-500" />
            <span className="font-display text-lg font-bold tracking-wider">THALA KINGDOM</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed">
            India&apos;s premier luxury sports e-commerce destination. Engineered for champions who rule the game.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-gold-500">Categories</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/shop?category=cricket" className="hover:text-white">Cricket</Link></li>
            <li><Link to="/shop?category=football" className="hover:text-white">Football</Link></li>
            <li><Link to="/shop?category=basketball" className="hover:text-white">Basketball</Link></li>
            <li><Link to="/shop?category=badminton" className="hover:text-white">Badminton</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-gold-500">Gear &amp; Apparel</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/shop?category=gym-equipment" className="hover:text-white">Gym Equipment</Link></li>
            <li><Link to="/shop?category=sportswear" className="hover:text-white">Sportswear</Link></li>
            <li><Link to="/shop?category=shoes" className="hover:text-white">Shoes</Link></li>
            <li><Link to="/shop?category=sports-accessories" className="hover:text-white">Sports Accessories</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-gold-500">Support</h4>
          <p className="text-sm">GSTIN: 29AABCT1234F1Z5</p>
          <p className="mt-1 text-sm">Bengaluru, Karnataka, India</p>
          <p className="mt-1 text-sm text-gold-400">support@thalakingdom.in</p>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-7xl border-t border-zinc-800 px-4 pt-6 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} THALA KINGDOM – RULE THE GAME. All rights reserved.
      </div>
    </footer>
  )
}
