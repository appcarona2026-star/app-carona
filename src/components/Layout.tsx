import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import logo from '../assets/logo.jpg'
import Versiculo from './Versiculo'
import Sino from './Sino'
import FaixaAoVivo from './FaixaAoVivo'
import IconeCarro from './IconeCarro'
import { IconeGrupo, IconePedir } from './Icones'
import '../styles/ajustes-design.css'

const classeAba = ({ isActive }: { isActive: boolean }) => 'menu-aba' + (isActive ? ' ativa' : '')

// O painel do responsável agora fica dentro do Perfil, para o menu ter só 5 abas.
export default function Layout(_props: { admin: boolean }) {
  const [foto, setFoto] = useState<string | null>(null)
  const { pathname } = useLocation()
  const naHome = pathname === '/'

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
      {!naHome && (
      <header className="cabecalho">
        <img className="cabecalho-logo" src={logo} alt="Logo da Oak Church Global" />
        <span className="cabecalho-titulo">Oak Church Global</span>
        <Sino compacto />
        {foto && <img className="cabecalho-foto" src={foto} alt="Sua foto" />}
        <button className="cabecalho-sair" onClick={() => supabase.auth.signOut()}>Sair</button>
      </header>
      )}

      <FaixaAoVivo />

      <div className="conteudo">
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
          <IconeCarro size={24} />
          <span>Caronas</span>
        </NavLink>

        <NavLink to="/pedir" className={classeAba} title="Pedir">
          <IconePedir size={24} />
          <span>Pedir</span>
        </NavLink>

        <NavLink to="/celulas" className={classeAba} title="Células">
          <IconeGrupo size={24} />
          <span>Células</span>
        </NavLink>

        <NavLink to="/perfil" className={classeAba} title="Perfil">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <span>Perfil</span>
        </NavLink>
      </nav>
    </div>
  )
}
