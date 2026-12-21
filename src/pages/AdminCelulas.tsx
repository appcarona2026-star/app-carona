import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

type Celula = {
  id: string
  nome: string
  lider: string
  telefone_lider: string | null
  endereco: string | null
  bairro: string | null
  dia_semana: string | null
  horario: string | null
  latitude: number | null
  longitude: number | null
}

const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']

const VAZIO = {
  nome: '',
  lider: '',
  telefone: '',
  endereco: '',
  bairro: '',
  dia: 'Quarta',
  horario: '20:00',
  lat: '',
  lng: '',
}

async function localizar(endereco: string, bairro: string): Promise<{ lat: number; lng: number; nome: string } | null> {
  const consulta = `${endereco}, ${bairro}, Ribeirão Preto, SP`
  const r = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(consulta)}`,
  )
  const d = await r.json()
  if (!d.length) return null
  return { lat: parseFloat(d[0].lat), lng: parseFloat(d[0].lon), nome: d[0].display_name as string }
}

export default function AdminCelulas() {
  const [lista, setLista] = useState<Celula[]>([])
  const [form, setForm] = useState(VAZIO)
  const [editando, setEditando] = useState<Celula | null>(null)
  const [busca, setBusca] = useState('')
  const [erro, setErro] = useState('')
  const [msg, setMsg] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function carregar() {
    const { data } = await supabase.from('celulas').select('*').order('nome')
    setLista((data ?? []) as Celula[])
  }

  useEffect(() => {
    carregar()
  }, [])

  function campo(nome: keyof typeof VAZIO) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm({ ...form, [nome]: e.target.value })
  }

  function editar(c: Celula) {
    setEditando(c)
    setErro('')
    setMsg('')
    setForm({
      nome: c.nome,
      lider: c.lider,
      telefone: c.telefone_lider ?? '',
      endereco: c.endereco ?? '',
      bairro: c.bairro ?? '',
      dia: c.dia_semana ?? 'Quarta',
      horario: c.horario ?? '20:00',
      lat: '',
      lng: '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelar() {
    setEditando(null)
    setForm(VAZIO)
    setErro('')
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setMsg('')

    const telefone = form.telefone.replace(/\D/g, '')
    if (form.nome.trim().length < 3 || form.lider.trim().length < 3) {
      setErro('Informe o nome da célula e o nome do líder.')
      return
    }
    if (telefone.length < 10) {
      setErro('Informe o WhatsApp do líder com DDD.')
      return
    }
    if (form.endereco.trim().length < 5 || form.bairro.trim().length < 2) {
      setErro('Informe o endereço (rua e número) e o bairro.')
      return
    }

    setSalvando(true)
    try {
      const dados: Record<string, unknown> = {
        nome: form.nome.trim(),
        lider: form.lider.trim(),
        telefone_lider: telefone,
        endereco: form.endereco.trim(),
        bairro: form.bairro.trim(),
        dia_semana: form.dia,
        horario: form.horario,
      }

      const latManual = parseFloat(form.lat.replace(',', '.'))
      const lngManual = parseFloat(form.lng.replace(',', '.'))
      const temManual = !Number.isNaN(latManual) && !Number.isNaN(lngManual)
      const enderecoIgual =
        editando !== null &&
        editando.endereco === dados.endereco &&
        editando.bairro === dados.bairro &&
        editando.latitude !== null

      let aviso = ''
      if (temManual) {
        dados.latitude = latManual
        dados.longitude = lngManual
      } else if (!enderecoIgual) {
        const achado = await localizar(form.endereco.trim(), form.bairro.trim())
        if (!achado) {
          setErro('Não encontrei esse endereço no mapa. Confira rua, número e bairro, ou informe latitude e longitude em "Ajustar coordenadas".')
          return
        }
        dados.latitude = achado.lat
        dados.longitude = achado.lng
        aviso = ` Localização encontrada: ${achado.nome}`
      }

      const resposta = editando
        ? await supabase.from('celulas').update(dados).eq('id', editando.id)
        : await supabase.from('celulas').insert(dados)
      if (resposta.error) {
        setErro('Não foi possível salvar: ' + resposta.error.message)
        return
      }

      setMsg((editando ? 'Célula atualizada.' : 'Célula cadastrada.') + aviso)
      setEditando(null)
      setForm(VAZIO)
      carregar()
    } catch {
      setErro('Não foi possível buscar o endereço agora. Tente de novo em instantes.')
    } finally {
      setSalvando(false)
    }
  }

  async function apagar(c: Celula) {
    if (!window.confirm(`Apagar a célula "${c.nome}"? Isso não pode ser desfeito.`)) return
    setErro('')
    setMsg('')
    const { error } = await supabase.from('celulas').delete().eq('id', c.id)
    if (error) setErro('Não foi possível apagar: ' + error.message)
    else {
      setMsg('Célula apagada.')
      carregar()
    }
  }

  const termo = busca.trim().toLowerCase()
  const filtradas = lista.filter(
    (c) =>
      !termo ||
      c.nome.toLowerCase().includes(termo) ||
      c.lider.toLowerCase().includes(termo) ||
      (c.bairro ?? '').toLowerCase().includes(termo),
  )
  const mostradas = filtradas.slice(0, 50)

  return (
    <main className="pagina">
      <Link to="/aprovacoes" className="botao">← Voltar</Link>
      <h1>Gerenciar células</h1>
      <p>{lista.length} células cadastradas.</p>

      <form onSubmit={salvar} className="cartao">
        <h2>{editando ? 'Editar célula' : 'Nova célula'}</h2>
        <label>Nome da célula
          <input className="campo" value={form.nome} onChange={campo('nome')} required />
        </label>
        <label>Nome do líder
          <input className="campo" value={form.lider} onChange={campo('lider')} required />
        </label>
        <label>WhatsApp do líder (com DDD)
          <input className="campo" type="tel" value={form.telefone} onChange={campo('telefone')} required />
        </label>
        <label>Endereço (rua e número)
          <input className="campo" value={form.endereco} onChange={campo('endereco')} required />
        </label>
        <label>Bairro
          <input className="campo" value={form.bairro} onChange={campo('bairro')} required />
        </label>
        <label>Dia da semana
          <select className="campo" value={form.dia} onChange={campo('dia')}>
            {DIAS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        <label>Horário
          <input className="campo" type="time" value={form.horario} onChange={campo('horario')} required />
        </label>

        <details>
          <summary>Ajustar coordenadas (opcional)</summary>
          <p>Só use se o endereço não for encontrado. Copie do Google Maps (botão direito no local).</p>
          <label>Latitude
            <input className="campo" value={form.lat} onChange={campo('lat')} placeholder="-21.1775" />
          </label>
          <label>Longitude
            <input className="campo" value={form.lng} onChange={campo('lng')} placeholder="-47.8103" />
          </label>
        </details>

        {erro && <p role="alert" className="erro">{erro}</p>}
        {msg && <p role="status" className="ok">{msg}</p>}
        <div className="acoes">
          <button disabled={salvando} className="botao botao-principal">
            {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Cadastrar célula'}
          </button>
          {editando && <button type="button" className="botao" onClick={cancelar}>Cancelar</button>}
        </div>
      </form>

      <h2>Células cadastradas</h2>
      <label>Buscar por nome, líder ou bairro
        <input className="campo" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </label>
      {mostradas.length === 0 && <p>Nenhuma célula encontrada.</p>}
      {mostradas.map((c) => (
        <div key={c.id} className="cartao">
          <div className="linha-topo">
            <strong>{c.nome}</strong>
            {c.latitude === null && <span className="selo">Sem local no mapa</span>}
          </div>
          <div>{c.bairro} · {c.dia_semana}, {c.horario}</div>
          <div>Líder: {c.lider} · {c.telefone_lider}</div>
          {c.endereco && <div>{c.endereco}</div>}
          <div className="acoes">
            <button className="botao" onClick={() => editar(c)}>Editar</button>
            <button className="botao" onClick={() => apagar(c)}>Apagar</button>
          </div>
        </div>
      ))}
      {filtradas.length > mostradas.length && (
        <p>Mostrando {mostradas.length} de {filtradas.length}. Use a busca para achar as outras.</p>
      )}
    </main>
  )
}