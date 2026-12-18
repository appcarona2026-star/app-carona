import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Pendente({ onVerificar }: { onVerificar: () => void }) {
  const [codigo, setCodigo] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function usarCodigo(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    if (!codigo.trim()) return
    setEnviando(true)
    const { data, error } = await supabase.rpc('usar_convite', { codigo_digitado: codigo })
    setEnviando(false)
    if (error) setErro(error.message)
    else if (data) onVerificar()
    else setErro('Código incorreto. Confira com a liderança.')
  }

  return (
    <main className="pagina pagina-estreita">
      <h1>Falta pouco</h1>
      <p>Digite o código de convite divulgado pela igreja para liberar o app.</p>

      <form onSubmit={usarCodigo}>
        <label>Código de convite
          <input className="campo" value={codigo} onChange={(e) => setCodigo(e.target.value)} autoCapitalize="characters" />
        </label>
        {erro && <p role="alert" className="erro">{erro}</p>}
        <button disabled={enviando} className="botao botao-principal">
          {enviando ? 'Verificando...' : 'Liberar meu acesso'}
        </button>
      </form>

      <p>Sem código? Um responsável pode aprovar o seu cadastro.</p>
      <div className="acoes">
        <button className="botao" onClick={onVerificar}>Já fui aprovado</button>
        <button className="botao" onClick={() => supabase.auth.signOut()}>Sair</button>
      </div>
    </main>
  )
}
