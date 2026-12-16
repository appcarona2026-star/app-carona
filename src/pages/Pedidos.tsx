import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type Pedido = {
  id: string
  bairro: string
  horario: string
  qtd_pessoas: number
  perfis: { nome: string; telefone: string } | null
}

const caixa = { display: 'block', width: '100%', padding: 12, margin: '6px 0 14px', borderRadius: 10, border: '1px solid #ccc', fontSize: 16, boxSizing: 'border-box' as const }
const cartao = { background: '#fff', border: '1px solid #ddd7ca', borderRadius: 14, padding: 14, margin: '0 0 12px' }
const botao = { padding: '10px 14px', fontSize: 16, borderRadius: 10, border: '1px solid #ddd7ca', background: '#fff', cursor: 'pointer', textDecoration: 'none', color: '#1c1a16', display: 'inline-block' }

export default function Pedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [mostrarForm, setMostrarForm] = useState(false)
  const [bairro, setBairro] = useState('')
  const [horario, setHorario] = useState('')
  const [qtd, setQtd] = useState(1)
  const [erro, setErro] = useState('')

  async function carregar() {
    const { data, error } = await supabase
      .from('pedidos')
      .select('id, bairro, horario, qtd_pessoas, perfis(nome, telefone)')
      .eq('ativo', true)
      .order('horario')
    if (!error && data) setPedidos(data as unknown as Pedido[])
  }

  useEffect(() => {
    carregar()
  }, [])

  async function publicar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    const { data: u } = await supabase.auth.getUser()
    if (!u.user) return
    const { error } = await supabase.from('pedidos').insert({
      passageiro_id: u.user.id,
      bairro: bairro.trim(),
      horario,
      qtd_pessoas: qtd,
    })
    if (error) {
      setErro('Não foi possível publicar: ' + error.message)
      return
    }
    setBairro('')
    setHorario('')
    setQtd(1)
    setMostrarForm(false)
    carregar()
  }

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 20 }}>
      <h1 style={{ margin: 0 }}>Pedir carona</h1>
      <p>Avise em qual bairro você está e que horas vai ao culto.</p>

      <button
        style={{ ...botao, background: '#8a6414', color: '#fff', margin: '0 0 16px' }}
        onClick={() => setMostrarForm(!mostrarForm)}
      >
        {mostrarForm ? 'Cancelar' : 'Pedir carona'}
      </button>

      {mostrarForm && (
        <form onSubmit={publicar} style={cartao}>
          <label>Seu bairro
            <input style={caixa} value={bairro} onChange={(e) => setBairro(e.target.value)} required />
          </label>
          <label>Horário do culto
            <input style={caixa} type="time" value={horario} onChange={(e) => setHorario(e.target.value)} required />
          </label>
          <label>Quantas pessoas
            <input style={caixa} type="number" min={1} max={8} value={qtd} onChange={(e) => setQtd(Number(e.target.value))} required />
          </label>
          {erro && <p role="alert" style={{ color: '#b00020' }}>{erro}</p>}
          <button style={{ ...botao, background: '#8a6414', color: '#fff' }}>Publicar pedido</button>
        </form>
      )}

      <h2>Pedidos de carona</h2>
      {pedidos.length === 0 && <p>Nenhum pedido no momento.</p>}

      {pedidos.map((p) => {
        const nome = p.perfis?.nome ?? 'Irmão(ã)'
        const tel = (p.perfis?.telefone ?? '').replace(/\D/g, '')
        const msg = encodeURIComponent(`Olá, ${nome}! Vi seu pedido de carona pelo app. Posso te levar do ${p.bairro} às ${p.horario.slice(0, 5)}.`)
        return (
          <div key={p.id} style={cartao}>
            <strong>{nome}</strong>
            <div>Precisa de carona do bairro {p.bairro} para o culto das {p.horario.slice(0, 5)}</div>
            <div>{p.qtd_pessoas} {p.qtd_pessoas === 1 ? 'pessoa' : 'pessoas'}</div>
            {tel && (
              <a style={{ ...botao, background: '#1f8a4c', color: '#fff', marginTop: 10 }} href={`https://wa.me/55${tel}?text=${msg}`} target="_blank" rel="noreferrer">
                Posso levar
              </a>
            )}
          </div>
        )
      })}
    </main>
  )
}