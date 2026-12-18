import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import logo from '../assets/logo.jpg'
import Versiculo from './Versiculo'

const classeAba = ({ isActive }: { isActive: boolean }) => 'menu-aba' + (isActive ? ' ativa' : '')

export default function Layout({ admin }: { admin: boolean }) {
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
      <header className="cabecalho">
        <img className="cabecalho-logo" src={logo} alt="Logo da igreja" />
        <span className="cabecalho-titulo">Carona da Igreja</span>
        {foto && <img className="cabecalho-foto" src={foto} alt="Sua foto" />}
        <button className="cabecalho-sair" onClick={() => supabase.auth.signOut()}>Sair</button>
      </header>

      <div className="conteudo">
        <Outlet />
      </div>

      <nav className="menu-inferior">
        <NavLink to="/caronas" className={classeAba}>Caronas</NavLink>
        <NavLink to="/pedir" className={classeAba}>Pedir</NavLink>
        <NavLink to="/celulas" className={classeAba}>Células</NavLink>
        <NavLink to="/perfil" className={classeAba}>Perfil</NavLink>
        {admin && <NavLink to="/aprovacoes" className={classeAba}>Aprovar</NavLink>}
      </nav>
    </div>
  )
}
