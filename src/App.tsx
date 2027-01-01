import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import Layout from './components/Layout'
import Login from './pages/Login'
import NovaSenha from './pages/NovaSenha'
import Pendente from './pages/Pendente'
import Home from './pages/Home'
import Caronas from './pages/Caronas'
import Pedidos from './pages/Pedidos'
import Celulas from './pages/Celulas'
import Perfil from './pages/Perfil'
import Aprovacoes from './pages/Aprovacoes'
import AdminCelulas from './pages/AdminCelulas'
import AdminCultos from './pages/AdminCultos'
import Notificacoes from './pages/Notificacoes'
import AoVivo from './pages/AoVivo'

type Estado = { aprovado: boolean; admin: boolean }

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [estado, setEstado] = useState<Estado | null>(null)
  const [recuperando, setRecuperando] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setCarregando(false)
    })
    const { data } = supabase.auth.onAuthStateChange((evento, s) => {
      setSession(s)
      if (evento === 'PASSWORD_RECOVERY') setRecuperando(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function verificar() {
    const { data: u } = await supabase.auth.getUser()
    if (!u.user) {
      setEstado(null)
      return
    }
    const { data } = await supabase.from('perfis').select('aprovado, admin').eq('id', u.user.id).maybeSingle()
    const aprovado = data?.aprovado ?? false
    setEstado({ aprovado, admin: aprovado && (data?.admin ?? false) })
  }

  useEffect(() => {
    window.addEventListener('perfil-atualizado', verificar)
    return () => window.removeEventListener('perfil-atualizado', verificar)
  }, [])

  const usuarioId = session?.user.id
  useEffect(() => {
    if (usuarioId) verificar()
    else setEstado(null)
  }, [usuarioId])

  if (carregando) return <p style={{ padding: 'var(--space-lg)' }}>Carregando...</p>
  if (!session) return <Login />
  if (recuperando) return <NovaSenha onConcluir={() => setRecuperando(false)} />
  if (!estado) return <p style={{ padding: 'var(--space-lg)' }}>Carregando...</p>
  if (!estado.aprovado) return <Pendente onVerificar={verificar} />

  return (
    <Routes>
      <Route element={<Layout admin={estado.admin} />}>
        <Route path="/" element={<Home />} />
        <Route path="/caronas" element={<Caronas />} />
        <Route path="/pedir" element={<Pedidos />} />
        <Route path="/celulas" element={<Celulas />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/notificacoes" element={<Notificacoes />} />
        <Route path="/ao-vivo" element={<AoVivo />} />
        {estado.admin && <Route path="/aprovacoes" element={<Aprovacoes />} />}
        {estado.admin && <Route path="/admin/celulas" element={<AdminCelulas />} />}
        {estado.admin && <Route path="/admin/cultos" element={<AdminCultos />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
