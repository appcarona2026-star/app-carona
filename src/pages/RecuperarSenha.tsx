import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function RecuperarSenha({ onVoltar }: { onVoltar: () => void }) {
  const [email, setEmail] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [enviado, setEnviado] = useState(false)

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    })
    setEnviando(false)
    if (error) setErro('Não foi possível enviar agora. Aguarde alguns minutos e tente de novo.')
    else setEnviado(true)
  }

  return (
    <div className="login-container">
      <div className="login-panel-right">
        <div className="login-content">
          <div className="login-header">
            <h1>Recuperar senha</h1>
            <p>Digite o e-mail da sua conta. Enviaremos um link para criar uma nova senha.</p>
          </div>

          {erro && (
            <div className="login-error">
              <span>{erro}</span>
            </div>
          )}

          {enviado ? (
            <>
              <p>Se esse e-mail estiver cadastrado, você vai receber o link em instantes. Confira também a caixa de spam.</p>
              <button type="button" className="login-button-secondary" onClick={onVoltar}>
                Voltar para o login
              </button>
            </>
          ) : (
            <form onSubmit={enviar} className="login-form">
              <div className="field">
                <label htmlFor="email-recuperar">E-mail</label>
                <div className="field-box">
                  <input
                    id="email-recuperar"
                    type="email"
                    className="field-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    required
                  />
                </div>
              </div>
              <button type="submit" className="login-button-submit" disabled={enviando}>
                {enviando ? 'Enviando...' : 'Enviar link'}
              </button>
              <button type="button" className="login-button-secondary" onClick={onVoltar} disabled={enviando}>
                Voltar
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
