import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import '../styles/admin-celulas.css'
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
  cep: string | null
  cidade: string | null
}

const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
const CENTRO: [number, number] = [-21.1775, -47.8103]

const VAZIO = {
  nome: '',
  lider: '',
  telefone: '',
  cep: '',
  rua: '',
  numero: '',
  bairro: '',
  cidade: 'Ribeirão Preto',
  uf: 'SP',
  dia: 'Quarta',
  horario: '20:00',
}

function mascaraCep(valor: string) {
  const d = valor.replace(/\D/g, '').slice(0, 8)
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d
}

function juntar(...partes: string[]) {
  return partes.map((p) => p.trim()).filter(Boolean).join(', ')
}

const esperar = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function nominatim(consulta: string): Promise<{ lat: number; lng: number } | null> {
  const r = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(consulta)}`,
  )
  const d = await r.json()
  return d.length ? { lat: parseFloat(d[0].lat), lng: parseFloat(d[0].lon) } : null
}

export default function AdminCelulas() {
  const [lista, setLista] = useState<Celula[]>([])
  const [form, setForm] = useState(VAZIO)
  const [editando, setEditando] = useState<Celula | null>(null)
  const [pos, setPos] = useState<[number, number] | null>(null)
  const [busca, setBusca] = useState('')
  const [erro, setErro] = useState('')
  const [msg, setMsg] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [buscando, setBuscando] = useState(false)
  const [buscandoCep, setBuscandoCep] = useState(false)

  const divMapa = useRef<HTMLDivElement>(null)
  const mapaRef = useRef<L.Map | null>(null)
  const pinoRef = useRef<L.Marker | null>(null)

  function colocarPino(lat: number, lng: number, centralizar = false) {
    const mapa = mapaRef.current
    if (!mapa) return
    if (pinoRef.current) {
      pinoRef.current.setLatLng([lat, lng])
    } else {
      const icone = L.divIcon({ className: '', html: '<div class="pino-admin"></div>', iconSize: [24, 24], iconAnchor: [12, 12] })
      const pino = L.marker([lat, lng], { draggable: true, icon: icone }).addTo(mapa)
      pino.on('dragend', () => {
        const p = pino.getLatLng()
        setPos([p.lat, p.lng])
      })
      pinoRef.current = pino
    }
    setPos([lat, lng])
    if (centralizar) mapa.setView([lat, lng], 17)
  }

  function tirarPino() {
    pinoRef.current?.remove()
    pinoRef.current = null
    setPos(null)
    mapaRef.current?.setView(CENTRO, 12)
  }

  useEffect(() => {
    const mapa = L.map(divMapa.current!).setView(CENTRO, 12)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(mapa)
    mapa.on('click', (e) => colocarPino(e.latlng.lat, e.latlng.lng))
    mapaRef.current = mapa
    return () => {
      mapa.remove()
      mapaRef.current = null
      pinoRef.current = null
    }
  }, [])

  async function carregar() {
    const { data } = await supabase.from('celulas').select('*').order('nome')
    setLista((data ?? []) as Celula[])
  }

  useEffect(() => {
    carregar()
  }, [])

  async function buscarCep(cep: string) {
    setBuscandoCep(true)
    setErro('')
    setMsg('')
    try {
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
      const d = await r.json()
      if (d.erro) {
        setErro('CEP não encontrado. Preencha a rua e o bairro.')
        return
      }
      setForm((f) => ({
        ...f,
        rua: d.logradouro || f.rua,
        bairro: d.bairro || f.bairro,
        cidade: d.localidade || f.cidade,
        uf: d.uf || f.uf,
      }))
      setMsg('Endereço preenchido pelo CEP. Digite o número e toque em "Buscar no mapa".')
    } catch {
      setErro('Não foi possível consultar o CEP agora. Preencha o endereço à mão.')
    } finally {
      setBuscandoCep(false)
    }
  }

  function mudarCep(e: React.ChangeEvent<HTMLInputElement>) {
    const valor = mascaraCep(e.target.value)
    setForm({ ...form, cep: valor })
    if (valor.replace(/\D/g, '').length === 8) buscarCep(valor.replace(/\D/g, ''))
  }

  function campo(nome: keyof typeof VAZIO) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm({ ...form, [nome]: e.target.value })
  }

  async function buscarNoMapa() {
    setErro('')
    setMsg('')
    if (form.rua.trim().length < 3 || form.bairro.trim().length < 2) {
      setErro('Preencha a rua e o bairro, ou digite o CEP.')
      return
    }
    setBuscando(true)
    try {
      const lugar = juntar(form.cidade, form.uf)
      const tentativas = [
        { q: juntar(form.rua, form.numero, form.bairro, lugar), exato: true },
        { q: juntar(form.rua, form.bairro, lugar), exato: false },
        { q: juntar(form.rua, lugar), exato: false },
      ]
      for (let i = 0; i < tentativas.length; i++) {
        if (i > 0) await esperar(1100)
        const achou = await nominatim(tentativas[i].q)
        if (achou) {
          colocarPino(achou.lat, achou.lng, true)
          setMsg(
            tentativas[i].exato
              ? 'Endereço encontrado. Confira se o pino está na casa certa. Se não estiver, arraste o pino ou toque no mapa.'
              : 'Achei a rua, mas não o número exato. Arraste o pino ou toque no mapa para marcar a casa.',
          )
          return
        }
      }
      await esperar(1100)
      const cidade = await nominatim(lugar)
      if (cidade) mapaRef.current?.setView([cidade.lat, cidade.lng], 14)
      setErro('Não encontrei o endereço no mapa. Toque no mapa, no lugar da casa, para marcar o pino.')
    } catch {
      setErro('Não foi possível buscar agora. Toque no mapa, no lugar da casa, para marcar o pino.')
    } finally {
      setBuscando(false)
    }
  }

  function editar(c: Celula) {
    setEditando(c)
    setErro('')
    setMsg('')
    const partes = (c.endereco ?? '').match(/^(.*),\s*([^,]+)$/)
    setForm({
      nome: c.nome,
      lider: c.lider,
      telefone: c.telefone_lider ?? '',
      cep: c.cep ? mascaraCep(c.cep) : '',
      rua: partes ? partes[1] : c.endereco ?? '',
      numero: partes ? partes[2] : '',
      bairro: c.bairro ?? '',
      cidade: c.cidade ?? 'Ribeirão Preto',
      uf: 'SP',
      dia: c.dia_semana ?? 'Quarta',
      horario: c.horario ?? '20:00',
    })
    if (c.latitude !== null && c.longitude !== null) colocarPino(c.latitude, c.longitude, true)
    else tirarPino()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function limpar() {
    setEditando(null)
    setForm(VAZIO)
    tirarPino()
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
    if (form.rua.trim().length < 3 || form.bairro.trim().length < 2) {
      setErro('Informe a rua e o bairro (ou digite o CEP).')
      return
    }
    if (!pos) {
      setErro('Marque o local no mapa: toque em "Buscar no mapa" ou toque no mapa, no lugar da casa.')
      return
    }

    setSalvando(true)
    const dados = {
      nome: form.nome.trim(),
      lider: form.lider.trim(),
      telefone_lider: telefone,
      endereco: juntar(form.rua, form.numero),
      bairro: form.bairro.trim(),
      cidade: form.cidade.trim(),
      cep: form.cep.replace(/\D/g, '') || null,
      dia_semana: form.dia,
      horario: form.horario,
      latitude: pos[0],
      longitude: pos[1],
    }
    const resposta = editando
      ? await supabase.from('celulas').update(dados).eq('id', editando.id)
      : await supabase.from('celulas').insert(dados)
    setSalvando(false)

    if (resposta.error) {
      setErro('Não foi possível salvar: ' + resposta.error.message)
      return
    }
    const foiEdicao = editando !== null
    limpar()
    setMsg(foiEdicao ? 'Célula atualizada.' : 'Célula cadastrada.')
    carregar()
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

        <label>CEP {buscandoCep && '(buscando...)'}
          <input className="campo" inputMode="numeric" value={form.cep} onChange={mudarCep} placeholder="00000-000" />
        </label>
        <label>Rua
          <input className="campo" value={form.rua} onChange={campo('rua')} required />
        </label>
        <label>Número
          <input className="campo" value={form.numero} onChange={campo('numero')} />
        </label>
        <label>Bairro
          <input className="campo" value={form.bairro} onChange={campo('bairro')} required />
        </label>
        <label>Cidade
          <input className="campo" value={form.cidade} onChange={campo('cidade')} required />
        </label>

        <div className="acoes acoes-folga">
          <button type="button" className="botao" disabled={buscando} onClick={buscarNoMapa}>
            {buscando ? 'Buscando...' : 'Buscar no mapa'}
          </button>
        </div>

        <div className="mapa-caixa">
          <div ref={divMapa} className="mapa" />
        </div>
        <p>{pos ? 'Local marcado no mapa. Arraste o pino se precisar ajustar.' : 'Local ainda não marcado. Toque no mapa no lugar da casa.'}</p>

        <label>Dia da semana
          <select className="campo" value={form.dia} onChange={campo('dia')}>
            {DIAS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        <label>Horário
          <input className="campo" type="time" value={form.horario} onChange={campo('horario')} required />
        </label>

        {erro && <p role="alert" className="erro">{erro}</p>}
        {msg && <p role="status" className="ok">{msg}</p>}
        <div className="acoes">
          <button disabled={salvando} className="botao botao-principal">
            {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Cadastrar célula'}
          </button>
          {editando && <button type="button" className="botao" onClick={limpar}>Cancelar</button>}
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