import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type Carona = {
  id: string
  bairro: string
  endereco: string
  horario: string
  vagas: number
  perfis: { nome: string; telefone: string } | null
}

export default function Caronas() {
  const [caronas, setCaronas] = useState<Carona[]>([])
  const [mostrarForm, setMostrarForm] = useState(false)
  const [bairro, setBairro] = useState('')
  const [endereco, setEndereco] = useState('')
  const [horario, setHorario] = useState('')
  const [vagas, setVagas] = useState(2)
  const [erro, setErro] = useState('')
  const [aberto, setAberto] = useState<string | null>(null)

  async function carregar() {
    const { data, error } = await supabase
      .from('caronas')
      .select('id, bairro, endereco, horario, vagas, perfis(nome, telefone)')
      .eq('ativa', true)
      .order('horario')
    if (!error && data) setCaronas(data as unknown as Carona[])
  }

  useEffect(() => {
    carregar()
  }, [])

  async function publicar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    const { data: u } = await supabase.auth.getUser()
    if (!u.user) return
    const { error } = await supabase.from('caronas').insert({
      motorista_id: u.user.id,
      bairro: bairro.trim(),
      endereco: endereco.trim(),
      horario,
      vagas,
    })
    if (error) {
      setErro('Não foi possível publicar: ' + error.message)
      return
    }
    setBairro('')
    setEndereco('')
    setHorario('')
    setVagas(2)
    setMostrarForm(false)
    carregar()
  }

  return (
    <main className="pagina">
      <h1>Caronas</h1>

      <button className="botao botao-principal espaco-v" onClick={() => setMostrarForm(!mostrarForm)}>
        {mostrarForm ? 'Cancelar' : 'Oferecer carona'}
      </button>

      {mostrarForm && (
        <form onSubmit={publicar} className="cartao">
          <label>Bairro onde você mora
            <input className="campo" value={bairro} onChange={(e) => setBairro(e.target.value)} required />
          </label>
          <label>Endereço ou ponto de saída
            <input className="campo" value={endereco} onChange={(e) => setEndereco(e.target.value)} required />
          </label>
          <label>Horário de saída
            <input className="campo" type="time" value={horario} onChange={(e) => setHorario(e.target.value)} required />
          </label>
          <label>Vagas no carro
            <input className="campo" type="number" min={1} max={8} value={vagas} onChange={(e) => setVagas(Number(e.target.value))} required />
          </label>
          {erro && <p role="alert" className="erro">{erro}</p>}
          <button className="botao botao-principal">Publicar vaga</button>
        </form>
      )}

      <h2>Vagas disponíveis</h2>
      {caronas.length === 0 && <p>Ainda não há vagas. Seja o primeiro a oferecer.</p>}

      {caronas.map((c) => {
        const nome = c.perfis?.nome ?? 'Motorista'
        const tel = (c.perfis?.telefone ?? '').replace(/\D/g, '')
        const msg = encodeURIComponent(`Olá, ${nome}! Vi sua carona do ${c.bairro} às ${c.horario.slice(0, 5)} no app. Ainda tem vaga?`)
        return (
          <div key={c.id} className="cartao">
            <strong>{nome}</strong>
            <div>Sai do bairro {c.bairro} às {c.horario.slice(0, 5)}</div>
            <div>{c.vagas} {c.vagas === 1 ? 'vaga' : 'vagas'}</div>
            {aberto === c.id && <p>Local de saída: {c.endereco}</p>}
            <div className="acoes">
              {aberto !== c.id && (
                <button className="botao" onClick={() => setAberto(c.id)}>Ver endereço</button>
              )}
              {tel && (
                <a className="botao botao-whatsapp" href={`https://wa.me/55${tel}?text=${msg}`} target="_blank" rel="noreferrer">
                  Chamar no WhatsApp
                </a>
              )}
            </div>
          </div>
        )
      })}
    </main>
  )
}
