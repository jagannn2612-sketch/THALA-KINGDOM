import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('tk_user')
    return saved ? JSON.parse(saved) : null
  })
  const [loading, setLoading] = useState(false)

  const login = async (username, password) => {
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login/', { username, password })
      localStorage.setItem('tk_access_token', data.access)
      localStorage.setItem('tk_refresh_token', data.refresh)
      localStorage.setItem('tk_user', JSON.stringify(data.user))
      setUser(data.user)
      return data.user
    } finally {
      setLoading(false)
    }
  }

  const register = async (payload) => {
    setLoading(true)
    try {
      const { data } = await api.post('/auth/register/', payload)
      localStorage.setItem('tk_access_token', data.access)
      localStorage.setItem('tk_refresh_token', data.refresh)
      localStorage.setItem('tk_user', JSON.stringify(data.user))
      setUser(data.user)
      return data.user
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('tk_access_token')
    localStorage.removeItem('tk_refresh_token')
    localStorage.removeItem('tk_user')
    setUser(null)
  }

  useEffect(() => {
    const token = localStorage.getItem('tk_access_token')
    if (token && !user) {
      api.get('/auth/profile/').then((res) => setUser(res.data)).catch(() => logout())
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
