import { useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AOS from 'aos'
import 'aos/dist/aos.css'

import Footer from './components/Footer'
import Navbar from './components/Navbar'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import AuthPage from './pages/AuthPage'
import CartCheckout from './pages/CartCheckout'
import Dashboard from './pages/Dashboard'
import Home from './pages/Home'
import InvoicePage from './pages/InvoicePage'
import ProductDetail from './pages/ProductDetail'
import Shop from './pages/Shop'

export default function App() {
  useEffect(() => {
    AOS.init({
      duration: 600,
      easing: 'ease-out-cubic',
      once: true,
      offset: 40,
    })
  }, [])

  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-obsidian text-white">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/product/:slug" element={<ProductDetail />} />
                <Route path="/cart" element={<CartCheckout />} />
                <Route path="/invoice/:id" element={<InvoicePage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/ceo-panel" element={<Dashboard forcedRole="CEO" />} />
                <Route path="/manager-panel" element={<Dashboard forcedRole="MANAGER" />} />
                <Route path="/assistant-manager-panel" element={<Dashboard forcedRole="ASSISTANT_MANAGER" />} />
                <Route path="/head-panel" element={<Dashboard forcedRole="HEAD" />} />
                <Route path="/staff-panel" element={<Dashboard forcedRole="STAFF" />} />
                <Route path="/customer-dashboard" element={<Dashboard forcedRole="CUSTOMER" />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  )
}
