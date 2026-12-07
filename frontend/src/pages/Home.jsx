import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination } from 'swiper/modules'
import { ArrowRight, ShieldCheck, Truck, Zap } from 'lucide-react'
import 'swiper/css'
import 'swiper/css/pagination'
import api from '../api/client'
import ProductCard from '../components/ProductCard'

const HERO_SLIDES = [
  {
    title: 'RULE THE GAME',
    subtitle: 'THALA KINGDOM PRO SERIES',
    desc: 'Handcrafted Grade-1 English Willow bats, FIFA-grade footballs, and carbon-plate footwear.',
    cta: 'Shop Collection',
    link: '/shop',
    image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=1600&q=80',
  },
  {
    title: 'ENGINEERED FOR VICTORY',
    subtitle: 'VELOCITY CARBON & TURF SERIES',
    desc: 'Nitrogen-infused midsoles and multi-directional studs built for explosive speed.',
    cta: 'Explore Footwear',
    link: '/shop?category=shoes',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1600&q=80',
  },
  {
    title: 'FORGE YOUR STRENGTH',
    subtitle: 'TITAN GYM & TRAINING GEAR',
    desc: 'Commercial-grade hex dumbbells, Olympic benches, and AeroDry compression apparel.',
    cta: 'Shop Gym Gear',
    link: '/shop?category=gym-equipment',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1600&q=80',
  },
]

export default function Home() {
  const [categories, setCategories] = useState([])
  const [featured, setFeatured] = useState([])

  useEffect(() => {
    api.get('/catalog/categories/').then((res) => setCategories(res.data)).catch(() => {})
    api.get('/catalog/products/?featured=true').then((res) => setFeatured(res.data)).catch(() => {})
  }, [])

  return (
    <div>
      {/* Hero Swiper Carousel */}
      <section className="relative">
        <Swiper
          modules={[Autoplay, Pagination]}
          autoplay={{ delay: 4500, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          loop
          className="h-[520px] md:h-[620px]"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <SwiperSlide key={idx}>
              <div className="relative h-full w-full">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="h-full w-full object-cover brightness-[0.42]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/70 to-transparent" />
                <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-center px-6">
                  <span className="mb-3 inline-block w-fit rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1 text-xs font-bold tracking-[0.2em] text-gold-400">
                    {slide.subtitle}
                  </span>
                  <h1 className="font-display text-5xl font-bold tracking-tight text-white md:text-7xl">
                    {slide.title}
                  </h1>
                  <p className="mt-4 max-w-xl text-base text-zinc-300 md:text-lg">{slide.desc}</p>
                  <div className="mt-8 flex gap-4">
                    <Link
                      to={slide.link}
                      className="gpu-btn inline-flex items-center gap-2 rounded-full bg-gold-500 px-7 py-3.5 text-sm font-bold text-black hover:bg-gold-400"
                    >
                      {slide.cta} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* Value Props */}
      <section className="border-y border-zinc-800/80 bg-charcoal py-6">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <Truck className="h-6 w-6 text-gold-500" />
            <div>
              <p className="text-sm font-bold text-white">Free Express Shipping</p>
              <p className="text-xs text-zinc-400">On all orders above ₹2,999</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-gold-500" />
            <div>
              <p className="text-sm font-bold text-white">100% Authentic Pro Gear</p>
              <p className="text-xs text-zinc-400">Official 1-Year Brand Warranty</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Zap className="h-6 w-6 text-gold-500" />
            <div>
              <p className="text-sm font-bold text-white">Razorpay &amp; COD Ready</p>
              <p className="text-xs text-zinc-400">Instant GST Invoices on every order</p>
            </div>
          </div>
        </div>
      </section>

      {/* 8 Sports Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="mb-8 flex items-end justify-between" data-aos="fade-up">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold-500">Disciplines</p>
            <h2 className="font-display text-3xl font-bold text-white md:text-4xl">
              SHOP BY SPORT
            </h2>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-gold-400 hover:underline">
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.slug}`}
              data-aos="fade-up"
              className="gpu-card group relative aspect-[4/3] overflow-hidden rounded-2xl border border-zinc-800"
            >
              <img
                src={cat.image_url}
                alt={cat.name}
                loading="lazy"
                className="h-full w-full object-cover brightness-50 transition-transform duration-500 will-change-transform group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="font-display text-xl font-bold text-white">{cat.name}</h3>
                <p className="text-xs text-gold-400">{cat.product_count} Products</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 pb-20">
        <div className="mb-8" data-aos="fade-up">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold-500">Elite Selection</p>
          <h2 className="font-display text-3xl font-bold text-white md:text-4xl">
            FEATURED PRO GEAR
          </h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>
    </div>
  )
}
