import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [modo, setModo] = useState<'entrar' | 'cadastrar'>('entrar')
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [codigo, setCodigo] = useState('')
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
        if (erroPerfil) {
          setErro('Conta criada, mas houve um erro ao salvar o perfil: ' + erroPerfil.message)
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

  return (
    <main className="pagina pagina-estreita">
      <h1>Carona da Igreja</h1>
      <p>{modo === 'entrar' ? 'Entre na sua conta.' : 'Crie sua conta.'}</p>
      <form onSubmit={enviar}>
        {modo === 'cadastrar' && (
          <>
            <label>Nome completo
              <input className="campo" value={nome} onChange={(e) => setNome(e.target.value)} />
            </label>
            <label>WhatsApp (com DDD)
              <input className="campo" type="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
            </label>
          </>
        )}
        {modo === 'cadastrar' && (
          <label>Código de convite (divulgado pela igreja)
            <input className="campo" value={codigo} onChange={(e) => setCodigo(e.target.value)} autoCapitalize="characters" />
          </label>
        )}
        <label>E-mail
          <input className="campo" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>Senha
          <input className="campo" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required minLength={6} />
        </label>
        {erro && <p role="alert" className="erro">{erro}</p>}
        <button disabled={enviando} className="botao botao-principal botao-largo">
          {enviando ? 'Aguarde...' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}
        </button>
      </form>
      <button className="link-troca" onClick={() => { setModo(modo === 'entrar' ? 'cadastrar' : 'entrar'); setErro('') }}>
        {modo === 'entrar' ? 'Ainda não tenho conta' : 'Já tenho conta'}
      </button>
    </main>
  )
}
