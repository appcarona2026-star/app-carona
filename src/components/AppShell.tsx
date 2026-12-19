import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import logo from '../assets/logo.jpg'
import Versiculo from './Versiculo'

const classeAba = ({ isActive }: { isActive: boolean }) => 'menu-aba' + (isActive ? ' ativa' : '')

/**
 * AppShell - Componente adaptativo de layout
 * - Mobile (<1024px): Bottom navigation flutuante
 * - Desktop (≥1024px): Sidebar fixa à esquerda
 * 
 * Respeita safe areas (notch do iPhone, barra inferior)
 */
export default function AppShell() {
  const [foto, setFoto] = useState<string | null>(null)
  const [isDesktop, setIsDesktop] = useState(false)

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

  // Detectar layout: mobile ou desktop
  useEffect(() => {
    const checkLayout = () => {
      setIsDesktop(window.innerWidth >= 1024)
    }

    checkLayout()
    window.addEventListener('resize', checkLayout)
    return () => window.removeEventListener('resize', checkLayout)
  }, [])

  const navItems = [
    { to: '/', label: 'Início', icon: 'home' },
    { to: '/caronas', label: 'Caronas', icon: 'car' },
    { to: '/pedir', label: 'Pedir', icon: 'plus' },
    { to: '/celulas', label: 'Células', icon: 'map' },
    { to: '/perfil', label: 'Perfil', icon: 'user' },
  ]

  const renderIcon = (icon: string) => {
    const iconSize = isDesktop ? 24 : 24
    switch (icon) {
      case 'home':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        )
      case 'car':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M19 17h2c1.1 0 2-0.9 2-2v-3c0-1.1-0.9-2-2-2h-0.5l-1.3-3.9C19 5.1 18.1 4 16.9 4h-9.8C5.9 4 5 5.1 5.3 6.1L4 10H3.5C2.4 10 1.5 10.9 1.5 12v3c0 1.1 0.9 2 2 2H5" />
            <circle cx="8.5" cy="17.5" r="2.5" />
            <circle cx="17.5" cy="17.5" r="2.5" />
            <path d="M5 10h14" />
          </svg>
        )
      case 'plus':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 7v10M7 12h10" />
          </svg>
        )
      case 'map':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        )
      case 'user':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        )
      default:
        return null
    }
  }

  if (isDesktop) {
    // DESKTOP: Sidebar fixa + Conteúdo
    return (
      <div className="app-shell-desktop">
        <Versiculo />

        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-header">
            <img src={logo} alt="Oak Church Global" className="sidebar-logo" />
            <h1 className="sidebar-title">Oak Church Global</h1>
          </div>

          <nav className="sidebar-nav">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `sidebar-nav-item ${isActive ? 'ativo' : ''}`}
                title={item.label}
              >
                <span className="sidebar-nav-icon">{renderIcon(item.icon)}</span>
                <span className="sidebar-nav-label">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="sidebar-footer">
            {foto ? (
              <img src={foto} alt="Perfil" className="sidebar-avatar" />
            ) : (
              <div className="sidebar-avatar-inicial">?</div>
            )}
            <button
              className="sidebar-logout"
              onClick={() => supabase.auth.signOut()}
              title="Sair"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </aside>

        {/* Conteúdo Principal */}
        <main className="app-main-desktop">
          <Outlet />
        </main>
      </div>
    )
  }

  // MOBILE: Header + Conteúdo + Bottom Nav
  return (
    <div className="app-shell-mobile">
      <Versiculo />

      {/* Header */}
      <header className="cabecalho">
        <img className="cabecalho-logo" src={logo} alt="Oak Church Global" />
        <span className="cabecalho-titulo">Oak Church Global</span>
        {foto && <img className="cabecalho-foto" src={foto} alt="Seu perfil" />}
        <button className="cabecalho-sair" onClick={() => supabase.auth.signOut()}>Sair</button>
      </header>

      {/* Conteúdo */}
      <div className="conteudo">
        <Outlet />
      </div>

      {/* Bottom Navigation */}
      <nav className="menu-inferior">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={classeAba}
            title={item.label}
          >
            {renderIcon(item.icon)}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
