import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import logo from '../assets/logo.jpg'
import Versiculo from './Versiculo'

const aba = ({ isActive }: { isActive: boolean }) => ({
  flex: 1,
  textAlign: 'center' as const,
  padding: '12px 4px',
  textDecoration: 'none',
  fontWeight: 700,
  color: isActive ? '#fff' : '#1c1a16',
  background: isActive ? '#8a6414' : 'transparent',
  borderRadius: 10,
})

export default function Layout() {
  const [foto, setFoto] = useState<string | null>(null)

  useEffect(() => {
    async function carregar() {
      const { data: u } = await supabase.auth.getUser()
      if (!u.user) return
      const { data } = await supabase.from('perfis').select('foto_url').eq('id', u.user.id).single()
      setFoto(data?.foto_url ?? null)
    }
    carregar()
    window.addEventListener('perfil-atualizado', carregar)
    return () => window.removeEventListener('perfil-atualizado', carregar)
  }, [])

  return (
    <div>
      <Versiculo />
      <header style={{ background: '#000', display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', borderBottom: '2px solid #b8892b' }}>
        <img src={logo} alt="Logo da igreja" style={{ height: 52, borderRadius: 4 }} />
        <span style={{ color: '#e8c26a', fontWeight: 800, flex: 1 }}>Carona da Igreja</span>
        {foto && <img src={foto} alt="Sua foto" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '2px solid #b8892b' }} />}
        <button onClick={() => supabase.auth.signOut()} style={{ padding: '8px 12px', fontSize: 14, borderRadius: 8, border: '1px solid #b8892b', background: 'transparent', color: '#e8c26a', cursor: 'pointer' }}>
          Sair
        </button>
      </header>

      <div style={{ paddingBottom: 90 }}>
        <Outlet />
      </div>

      <nav style={{ position: 'fixed', left: 0, right: 0, bottom: 0, background: '#fff', borderTop: '1px solid #ddd7ca', display: 'flex', gap: 6, padding: 8 }}>
        <NavLink to="/caronas" style={aba}>Caronas</NavLink>
        <NavLink to="/pedir" style={aba}>Pedir</NavLink>
        git add .<NavLink to="/celulas" style={aba}>Células</NavLink>
        <NavLink to="/perfil" style={aba}>Perfil</NavLink>
      </nav>
    </div>
  )
}