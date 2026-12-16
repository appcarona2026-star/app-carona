import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [modo, setModo] = useState<'entrar' | 'cadastrar'>('entrar')
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setEnviando(true)

    if (modo === 'entrar') {
      const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
      if (error) setErro('E-mail ou senha incorretos.')
    } else {
      if (nome.trim().length < 3 || telefone.replace(/\D/g, '').length < 10) {
        setErro('Informe seu nome e o WhatsApp com DDD.')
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
        if (erroPerfil) setErro('Conta criada, mas houve um erro ao salvar o perfil: ' + erroPerfil.message)
      } else {
        setErro('Confirme seu e-mail para continuar.')
      }
    }
    setEnviando(false)
  }

  const campo = { display: 'block', width: '100%', padding: 12, margin: '6px 0 14px', borderRadius: 10, border: '1px solid #ccc', fontSize: 16, boxSizing: 'border-box' as const }

  return (
    <main style={{ maxWidth: 420, margin: '0 auto', padding: 20 }}>
      <h1>Carona da Igreja</h1>
      <p>{modo === 'entrar' ? 'Entre na sua conta.' : 'Crie sua conta.'}</p>
      <form onSubmit={enviar}>
        {modo === 'cadastrar' && (
          <>
            <label>Nome completo
              <input style={campo} value={nome} onChange={(e) => setNome(e.target.value)} />
            </label>
            <label>WhatsApp (com DDD)
              <input style={campo} type="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
            </label>
          </>
        )}
        <label>E-mail
          <input style={campo} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>Senha
          <input style={campo} type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required minLength={6} />
        </label>
        {erro && <p role="alert" style={{ color: '#b00020' }}>{erro}</p>}
        <button disabled={enviando} style={{ ...campo, background: '#8a6414', color: '#fff', border: 0, fontWeight: 700 }}>
          {enviando ? 'Aguarde...' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}
        </button>
      </form>
      <button onClick={() => { setModo(modo === 'entrar' ? 'cadastrar' : 'entrar'); setErro('') }}
        style={{ background: 'none', border: 0, color: '#8a6414', fontSize: 16, cursor: 'pointer' }}>
        {modo === 'entrar' ? 'Ainda não tenho conta' : 'Já tenho conta'}
      </button>
    </main>
  )
}