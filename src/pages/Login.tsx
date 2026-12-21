import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import logoPng512 from '../assets/logo-carvalhos-512.png'
import logoPng256 from '../assets/logo-carvalhos-256.png'
import InstalarApp from '../components/InstalarApp'
import RecuperarSenha from './RecuperarSenha'

export default function Login() {
  const [modo, setModo] = useState<'entrar' | 'cadastrar'>('entrar')
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [codigo, setCodigo] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 1024)
  const [recuperando, setRecuperando] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setEnviando(true)

    if (modo === 'entrar') {
      const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
      if (error) setErro('E-mail ou senha incorretos. Tente de novo.')
    } else {
      if (nome.trim().length < 3 || telefone.replace(/\D/g, '').length < 10) {
        setErro('Informe seu nome completo e o WhatsApp com DDD.')
        setEnviando(false)
        return
      }
      const { data, error } = await supabase.auth.signUp({ email, password: senha })
      if (error || !data.user) {
        setErro('Não foi possível cadastrar. Verifique o e-mail e use uma senha com 6 ou mais caracteres.')
      } else if (data.session) {
        const { error: erroPerfil } = await supabase
          .from('perfis')
          .insert({ id: data.user.id, nome: nome.trim(), telefone })
        if (erroPerfil) {
          setErro('Conta criada, mas houve um erro ao salvar o perfil.')
        } else {
          if (codigo.trim()) await supabase.rpc('usar_convite', { codigo_digitado: codigo })
          window.dispatchEvent(new Event('perfil-atualizado'))
        }
      } else {
        setErro('Confirme seu e-mail para continuar.')
      }
    }
    setEnviando(false)
  }

  if (recuperando) return <RecuperarSenha onVoltar={() => setRecuperando(false)} />

  return (
    <div className="login-container">
      {/* Desktop Left Panel */}
      {isDesktop && (
        <div className="login-panel-left">
          <div className="login-panel-left-content">
            <div className="login-panel-left-logo">
              <img
                src={logoPng256}
                alt="Oak Church Global"
              />
            </div>
            <div className="login-panel-left-title">CARVALHOS DE JUSTIÇA</div>
            <div className="login-panel-left-tagline">
              Caminhar juntos é chegar mais longe
            </div>
          </div>
        </div>
      )}

      {/* Right Panel (Mobile + Desktop) */}
      <div className="login-panel-right">
        <div className="login-content">
          {/* Logo - Mobile Only */}
          <div className="login-logo">
            <img
              src={logoPng512}
              srcSet={`${logoPng256} 256w, ${logoPng512} 512w`}
              sizes="(max-width: 413px) 150px, 170px"
              alt="Oak Church Global - Carvalhos de Justiça"
            />
          </div>

          {/* Header */}
          <div className="login-header">
            <h1>{modo === 'entrar' ? 'Bem-vindo de volta' : 'Criar conta'}</h1>
            <p>{modo === 'entrar' ? 'Entre para pedir ou oferecer carona' : 'Junte-se à nossa comunidade'}</p>
          </div>

          <InstalarApp />

          {/* Error Message */}
          {erro && (
            <div className="login-error">
              <svg
                className="login-error-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{erro}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={enviar} className="login-form">
            {/* Nome (Cadastro Only) */}
            {modo === 'cadastrar' && (
              <div className="field">
                <label htmlFor="nome">Nome completo</label>
                <div className="field-box">
                  <svg
                    className="field-icon"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <input
                    id="nome"
                    type="text"
                    className="field-input"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="João da Silva"
                    required
                  />
                </div>
              </div>
            )}

            {/* Telefone (Cadastro Only) */}
            {modo === 'cadastrar' && (
              <div className="field">
                <label htmlFor="telefone">WhatsApp (com DDD)</label>
                <div className="field-box">
                  <svg
                    className="field-icon"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <input
                    id="telefone"
                    type="tel"
                    className="field-input"
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="(11) 98765-4321"
                    required
                  />
                </div>
              </div>
            )}

            {/* Código de convite (Cadastro Only) */}
            {modo === 'cadastrar' && (
              <div className="field">
                <label htmlFor="codigo">Código de convite</label>
                <div className="field-box">
                  <svg
                    className="field-icon"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
                  </svg>
                  <input
                    id="codigo"
                    type="text"
                    className="field-input"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    placeholder="Código divulgado pela igreja"
                    autoCapitalize="characters"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div className="field">
              <label htmlFor="email">E-mail</label>
              <div className="field-box">
                <svg
                  className="field-icon"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <input
                  id="email"
                  type="email"
                  className="field-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@exemplo.com"
                  required
                />
              </div>
            </div>

            {/* Senha */}
            <div className="field">
              <label htmlFor="senha">Senha</label>
              <div className="field-box">
                <svg
                  className="field-icon"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  id="senha"
                  type={mostrarSenha ? 'text' : 'password'}
                  className="field-input"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  className="field-action"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {mostrarSenha ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Forgot Password (Entrar Only) */}
            {modo === 'entrar' && (
              <a
                href="#"
                className="login-forgot-password"
                onClick={(e) => { e.preventDefault(); setRecuperando(true) }}
              >
                Esqueci minha senha
              </a>
            )}

            {/* Primary Button */}
            <button
              type="submit"
              className="login-button-submit"
              disabled={enviando}
            >
              {enviando ? (
                <>
                  <span className="login-spinner" />
                  {modo === 'entrar' ? 'Entrando...' : 'Criando conta...'}
                </>
              ) : (
                modo === 'entrar' ? 'Entrar' : 'Criar conta'
              )}
            </button>

            {/* Divider */}
            <div className="login-divider">
              <span>ou</span>
            </div>

            {/* Secondary Button */}
            <button
              type="button"
              className="login-button-secondary"
              onClick={() => {
                setModo(modo === 'entrar' ? 'cadastrar' : 'entrar')
                setErro('')
                setNome('')
                setTelefone('')
                setCodigo('')
                setEmail('')
                setSenha('')
                setMostrarSenha(false)
              }}
              disabled={enviando}
            >
              {modo === 'entrar' ? 'Criar conta' : 'Já tenho conta'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}