import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

type Cadastro = {
  id: string
  nome: string
  telefone: string
  bairro: string | null
  aprovado: boolean
  admin: boolean
}

export default function Aprovacoes() {
  const [lista, setLista] = useState<Cadastro[]>([])
  const [erro, setErro] = useState('')
  const [codigo, setCodigo] = useState('')
  const [novoCodigo, setNovoCodigo] = useState('')
  const [aviso, setAviso] = useState('')

  async function carregar() {
    const { data } = await supabase
      .from('perfis')
      .select('id, nome, telefone, bairro, aprovado, admin')
      .order('criado_em', { ascending: false })
    setLista((data ?? []) as Cadastro[])
  }

  async function carregarCodigo() {
    const { data } = await supabase.rpc('ver_convite')
    setCodigo((data as string | null) ?? '')
  }

  useEffect(() => {
    carregar()
    carregarCodigo()
  }, [])

  async function trocarCodigo(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setAviso('')
    const { error } = await supabase.rpc('trocar_convite', { novo: novoCodigo })
    if (error) {
      setErro('Não foi possível trocar o código: ' + error.message)
      return
    }
    setNovoCodigo('')
    setAviso('Código trocado. Avise a comunidade.')
    carregarCodigo()
  }

  async function definir(id: string, valor: boolean) {
    setErro('')
    const { error } = await supabase.rpc('aprovar_cadastro', { alvo: id, valor })
    if (error) setErro('Não foi possível atualizar: ' + error.message)
    else carregar()
  }

  const pendentes = lista.filter((c) => !c.aprovado)
  const aprovados = lista.filter((c) => c.aprovado)

  function linkWhats(c: Cadastro) {
    const tel = c.telefone.replace(/\D/g, '')
    const msg = encodeURIComponent(`Olá, ${c.nome}! Recebi seu cadastro no app de caronas e estou confirmando que é você.`)
    return `https://wa.me/55${tel}?text=${msg}`
  }

  return (
    <main className="pagina">
      <h1>Aprovar cadastros</h1>
      <p>Confirme quem é a pessoa antes de aprovar. Só membros devem entrar.</p>
      <Link to="/admin/celulas" className="botao botao-principal espaco-v">Gerenciar células</Link>
      {erro && <p role="alert" className="erro">{erro}</p>}

      <h2>Código de convite</h2>
      <div className="cartao">
        <p>Quem digitar este código no cadastro entra sem precisar de aprovação.</p>
        <p className="negrito">{codigo || '...'}</p>
        <form onSubmit={trocarCodigo}>
          <label>Novo código (mínimo 8 caracteres)
            <input className="campo" value={novoCodigo} onChange={(e) => setNovoCodigo(e.target.value)} required minLength={8} />
          </label>
          {aviso && <p role="status" className="ok">{aviso}</p>}
          <button className="botao">Trocar código</button>
        </form>
      </div>

      <h2>Aguardando aprovação ({pendentes.length})</h2>
      {pendentes.length === 0 && <p>Nenhum cadastro pendente.</p>}
      {pendentes.map((c) => (
        <div key={c.id} className="cartao">
          <strong>{c.nome}</strong>
          <div>{c.telefone}{c.bairro ? ` · ${c.bairro}` : ''}</div>
          <div className="acoes">
            <button className="botao botao-principal" onClick={() => definir(c.id, true)}>Aprovar</button>
            <a className="botao botao-whatsapp" href={linkWhats(c)} target="_blank" rel="noreferrer">Confirmar no WhatsApp</a>
          </div>
        </div>
      ))}

      <h2>Aprovados ({aprovados.length})</h2>
      {aprovados.map((c) => (
        <div key={c.id} className="cartao">
          <div className="linha-topo">
            <strong>{c.nome}</strong>
            {c.admin && <span className="selo">Responsável</span>}
          </div>
          <div>{c.telefone}{c.bairro ? ` · ${c.bairro}` : ''}</div>
          {!c.admin && (
            <div className="acoes">
              <button className="botao" onClick={() => definir(c.id, false)}>Revogar acesso</button>
            </div>
          )}
        </div>
      ))}
    </main>
  )
}