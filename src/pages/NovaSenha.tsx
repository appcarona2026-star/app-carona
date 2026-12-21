import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function NovaSenha({ onConcluir }: { onConcluir: () => void }) {
  const [senha, setSenha] = useState('')
  const [confirma, setConfirma] = useState('')
  const [mostrar, setMostrar] = useState(false)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    if (senha.length < 6) {
      setErro('Use uma senha com 6 ou mais caracteres.')
      return
    }
    if (senha !== confirma) {
      setErro('As senhas não são iguais.')
      return
    }
    setEnviando(true)
    const { error } = await supabase.auth.updateUser({ password: senha })
    setEnviando(false)
    if (error) {
      setErro('Não foi possível salvar a nova senha. Peça um novo link e tente de novo.')
      return
    }
    window.history.replaceState(null, '', '/')
    onConcluir()
  }

  return (
    <div className="login-container">
      <div className="login-panel-right">
        <div className="login-content">
          <div className="login-header">
            <h1>Nova senha</h1>
            <p>Escolha uma nova senha para entrar no app.</p>
          </div>

          {erro && (
            <div className="login-error">
              <span>{erro}</span>
            </div>
          )}

          <form onSubmit={salvar} className="login-form">
            <div className="field">
              <label htmlFor="nova-senha">Nova senha</label>
              <div className="field-box">
                <input
                  id="nova-senha"
                  type={mostrar ? 'text' : 'password'}
                  className="field-input"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="confirma-senha">Repita a nova senha</label>
              <div className="field-box">
                <input
                  id="confirma-senha"
                  type={mostrar ? 'text' : 'password'}
                  className="field-input"
                  value={confirma}
                  onChange={(e) => setConfirma(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
            </div>
            <button type="button" className="login-button-secondary" onClick={() => setMostrar(!mostrar)}>
              {mostrar ? 'Ocultar senhas' : 'Mostrar senhas'}
            </button>
            <button type="submit" className="login-button-submit" disabled={enviando}>
              {enviando ? 'Salvando...' : 'Salvar nova senha'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}