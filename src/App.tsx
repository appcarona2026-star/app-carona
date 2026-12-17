import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import AppShell from './components/AppShell'
import Login from './pages/Login'
import Home from './pages/Home'
import Caronas from './pages/Caronas'
import Pedidos from './pages/Pedidos'
import Celulas from './pages/Celulas'
import Perfil from './pages/Perfil'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setCarregando(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (carregando) return <p style={{ padding: 'var(--space-lg)' }}>Carregando...</p>
  if (!session) return <Login />

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Home />} />
        <Route path="/caronas" element={<Caronas />} />
        <Route path="/pedir" element={<Pedidos />} />
        <Route path="/celulas" element={<Celulas />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}