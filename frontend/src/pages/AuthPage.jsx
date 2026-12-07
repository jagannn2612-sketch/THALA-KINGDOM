import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Crown } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function AuthPage() {
  const { login, register, loading } = useAuth()
  const navigate = useNavigate()
  const [isRegister, setIsRegister] = useState(false)
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    phone: '',
  })
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      if (isRegister) {
        await register(form)
      } else {
        await login(form.username, form.password)
      }
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed. Please check credentials.')
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-gold-500/20 bg-charcoal p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <Crown className="mx-auto h-10 w-10 text-gold-500" />
          <h1 className="mt-2 font-display text-2xl font-bold text-white">
            {isRegister ? 'JOIN THALA KINGDOM' : 'WELCOME BACK'}
          </h1>
          <p className="text-xs text-zinc-400">THALA KINGDOM – RULE THE GAME</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <input
            required
            placeholder="Username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            className="w-full rounded-xl border border-zinc-800 bg-obsidian px-4 py-3 text-sm text-white focus:border-gold-500 focus:outline-none"
          />
          {isRegister && (
            <>
              <input
                required
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-zinc-800 bg-obsidian px-4 py-3 text-sm text-white focus:border-gold-500 focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="First Name"
                  value={form.first_name}
                  onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                  className="w-full rounded-xl border border-zinc-800 bg-obsidian px-4 py-3 text-sm text-white"
                />
                <input
                  placeholder="Last Name"
                  value={form.last_name}
                  onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                  className="w-full rounded-xl border border-zinc-800 bg-obsidian px-4 py-3 text-sm text-white"
                />
              </div>
            </>
          )}
          <input
            required
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-xl border border-zinc-800 bg-obsidian px-4 py-3 text-sm text-white focus:border-gold-500 focus:outline-none"
          />

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="gpu-btn w-full rounded-xl bg-gold-500 py-3 text-sm font-bold text-black hover:bg-gold-400"
          >
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <button
          onClick={() => setIsRegister(!isRegister)}
          className="mt-4 w-full text-center text-xs text-zinc-400 hover:text-gold-400"
        >
          {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Register"}
        </button>
      </div>
    </div>
  )
}
