import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import logo from '../assets/logo.jpg'
import Versiculo from './Versiculo'
import InstalarApp from './InstalarApp'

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
        <img className="cabecalho-logo" src={logo} alt="Logo da Oak Church Global" />
        <span className="cabecalho-titulo">Oak Church Global</span>
        {foto && <img className="cabecalho-foto" src={foto} alt="Sua foto" />}
        <button className="cabecalho-sair" onClick={() => supabase.auth.signOut()}>Sair</button>
      </header>

      <div className="conteudo">
              <div className="conteudo">
        <InstalarApp />
        <Outlet />
      </div>
        <Outlet />
      </div>

      <nav className="menu-inferior">
        <NavLink to="/" end className={classeAba} title="Início">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>Início</span>
        </NavLink>

        <NavLink to="/caronas" className={classeAba} title="Caronas">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M18 8h1a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-10a4 4 0 0 1 4-4h1" />
            <circle cx="7" cy="20" r="2" />
            <circle cx="17" cy="20" r="2" />
            <path d="M6 8V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
          </svg>
          <span>Caronas</span>
        </NavLink>

        <NavLink to="/pedir" className={classeAba} title="Pedir">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 7v10M7 12h10" />
          </svg>
          <span>Pedir</span>
        </NavLink>

        <NavLink to="/celulas" className={classeAba} title="Células">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
          </svg>
          <span>Células</span>
        </NavLink>

        <NavLink to="/perfil" className={classeAba} title="Perfil">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <span>Perfil</span>
        </NavLink>

        {admin && (
          <NavLink to="/aprovacoes" className={classeAba} title="Aprovar">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <span>Aprovar</span>
          </NavLink>
        )}
      </nav>
    </div>
  )
}