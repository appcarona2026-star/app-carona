import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import '../styles/admin-celulas.css'
import { supabase } from '../lib/supabase'
import { juntar, localizarEndereco, mascaraCep } from '../lib/endereco'
import Button from '../components/Button'
import Card from '../components/Card'
import Input from '../components/Input'
import Alert from '../components/Alert'
import Chip from '../components/Chip'
import CampoCep from '../components/CampoCep'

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
  modalidade: string | null
}

const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
const CENTRO: [number, number] = [-21.1775, -47.8103]

const VAZIO = {
  modalidade: 'presencial',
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

export default function AdminCelulas() {
  const navigate = useNavigate()
  const [lista, setLista] = useState<Celula[]>([])
  const [form, setForm] = useState(VAZIO)
  const [editando, setEditando] = useState<Celula | null>(null)
  const [pos, setPos] = useState<[number, number] | null>(null)
  const [busca, setBusca] = useState('')
  const [erro, setErro] = useState('')
  const [msg, setMsg] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [buscando, setBuscando] = useState(false)

  const online = form.modalidade === 'online'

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

  // o mapa fica escondido quando a célula é online; ao voltar, ele precisa recalcular o tamanho
  useEffect(() => {
    if (!online) setTimeout(() => mapaRef.current?.invalidateSize(), 50)
  }, [online])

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

  async function buscarNoMapa() {
    setErro('')
    setMsg('')
    if (form.rua.trim().length < 3 || form.bairro.trim().length < 2) {
      setErro('Preencha a rua e o bairro, ou digite o CEP.')
      return
    }
    setBuscando(true)
    try {
      const achou = await localizarEndereco({
        rua: form.rua,
        numero: form.numero,
        bairro: form.bairro,
        cidade: form.cidade,
        uf: form.uf,
      })
      if (achou) {
        colocarPino(achou.lat, achou.lng, true)
        setMsg(
          achou.exato
            ? 'Endereço encontrado. Confira se o pino está na casa certa. Se não estiver, arraste o pino ou toque no mapa.'
            : 'Achei a rua, mas não o número exato. Arraste o pino ou toque no mapa para marcar a casa.',
        )
        return
      }
      const cidade = await localizarEndereco({ rua: '', numero: '', bairro: '', cidade: form.cidade, uf: form.uf })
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
      modalidade: c.modalidade === 'online' ? 'online' : 'presencial',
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
      setErro('Informe o nome da célula e o nome do responsável.')
      return
    }
    if (telefone.length < 10) {
      setErro('Informe o WhatsApp do responsável com DDD.')
      return
    }
    if (!online) {
      if (form.rua.trim().length < 3 || form.bairro.trim().length < 2) {
        setErro('Informe a rua e o bairro (ou digite o CEP).')
        return
      }
      if (!pos) {
        setErro('Marque o local no mapa: toque em "Buscar no mapa" ou toque no mapa, no lugar da casa.')
        return
      }
    }

    setSalvando(true)
    const dados = {
      modalidade: online ? 'online' : 'presencial',
      nome: form.nome.trim(),
      lider: form.lider.trim(),
      telefone_lider: telefone,
      dia_semana: form.dia,
      horario: form.horario,
      endereco: online ? null : juntar(form.rua, form.numero),
      bairro: online ? null : form.bairro.trim(),
      cidade: online ? null : form.cidade.trim(),
      cep: online ? null : form.cep.replace(/\D/g, '') || null,
      latitude: online || !pos ? null : pos[0],
      longitude: online || !pos ? null : pos[1],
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
      <Button variant="tertiary" size="sm" onClick={() => navigate('/aprovacoes')} style={{ marginBottom: 'var(--space-lg)' }}>
        ← Voltar
      </Button>

      <section style={{ marginBottom: 'var(--space-lg)' }}>
        <h1>Gerenciar células</h1>
        <p style={{ color: 'var(--color-text-secondary)' }}>{lista.length} células cadastradas.</p>
      </section>

      <Card variant="highlighted" style={{ marginBottom: 'var(--space-xl)' }}>
        <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-md)' }}>
          {editando ? 'Editar célula' : 'Nova célula'}
        </h2>

        <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
          <Button
            type="button"
            variant={!online ? 'primary' : 'secondary'}
            size="md"
            fullWidth
            onClick={() => setForm({ ...form, modalidade: 'presencial' })}
          >
            Presencial
          </Button>
          <Button
            type="button"
            variant={online ? 'primary' : 'secondary'}
            size="md"
            fullWidth
            onClick={() => setForm({ ...form, modalidade: 'online' })}
          >
            Online
          </Button>
        </div>

        <form onSubmit={salvar}>
          <Input label="Nome da célula" value={form.nome} onChange={campo('nome')} required style={{ marginBottom: 'var(--space-md)' }} />
          <Input label="Nome do responsável" value={form.lider} onChange={campo('lider')} required style={{ marginBottom: 'var(--space-md)' }} />
          <Input label="WhatsApp do responsável (com DDD)" type="tel" value={form.telefone} onChange={campo('telefone')} required style={{ marginBottom: 'var(--space-md)' }} />

          {!online && (
            <>
              <CampoCep
                valor={form.cep}
                onMudar={(cep) => setForm((f) => ({ ...f, cep }))}
                onEndereco={(e) => setForm((f) => ({ ...f, rua: e.rua, bairro: e.bairro, cidade: e.cidade, uf: e.uf }))}
              />
              <Input label="Rua" value={form.rua} onChange={campo('rua')} style={{ marginBottom: 'var(--space-md)' }} />
              <Input label="Número" value={form.numero} onChange={campo('numero')} style={{ marginBottom: 'var(--space-md)' }} />
              <Input label="Bairro" value={form.bairro} onChange={campo('bairro')} style={{ marginBottom: 'var(--space-md)' }} />
              <Input label="Cidade" value={form.cidade} onChange={campo('cidade')} style={{ marginBottom: 'var(--space-md)' }} />

              <Button type="button" variant="secondary" size="md" fullWidth isLoading={buscando} onClick={buscarNoMapa} style={{ marginBottom: 'var(--space-md)' }}>
                {buscando ? 'Buscando...' : 'Buscar no mapa'}
              </Button>
            </>
          )}

          {/* o mapa fica sempre na tela (escondido na célula online) para não perder o estado */}
          <div style={{ display: online ? 'none' : 'block' }}>
            <div className="mapa-caixa">
              <div ref={divMapa} className="mapa" />
            </div>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-md)' }}>
              {pos ? 'Local marcado no mapa. Arraste o pino se precisar ajustar.' : 'Local ainda não marcado. Toque no mapa no lugar da casa.'}
            </p>
          </div>

          <label style={{ display: 'block', marginBottom: 'var(--space-md)' }}>
            Dia da semana
            <select className="campo" value={form.dia} onChange={campo('dia')}>
              {DIAS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
          <Input label="Horário" type="time" value={form.horario} onChange={campo('horario')} required style={{ marginBottom: 'var(--space-md)' }} />

          {erro && <Alert type="error" title="Erro" style={{ marginBottom: 'var(--space-md)' }}>{erro}</Alert>}
          {msg && <Alert type="success" title="Sucesso" style={{ marginBottom: 'var(--space-md)' }}>{msg}</Alert>}

          <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
            <Button variant="primary" size="md" type="submit" isLoading={salvando}>
              {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Cadastrar célula'}
            </Button>
            {editando && <Button variant="tertiary" size="md" type="button" onClick={limpar}>Cancelar</Button>}
          </div>
        </form>
      </Card>

      <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-md)' }}>Células cadastradas</h2>
      <Input label="Buscar por nome, responsável ou bairro" value={busca} onChange={(e) => setBusca(e.target.value)} style={{ marginBottom: 'var(--space-lg)' }} />

      {mostradas.length === 0 && <p style={{ color: 'var(--color-text-secondary)' }}>Nenhuma célula encontrada.</p>}
      {mostradas.map((c) => {
        const ehOnline = c.modalidade === 'online'
        return (
          <Card key={c.id} variant="default" style={{ marginBottom: 'var(--space-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-md)', marginBottom: 'var(--space-sm)' }}>
              <div style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-weight-bold)' }}>{c.nome}</div>
              <div style={{ display: 'flex', gap: 'var(--space-xs)', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <Chip label={ehOnline ? 'Online' : 'Presencial'} />
                {!ehOnline && c.latitude === null && <Chip label="Sem local no mapa" />}
              </div>
            </div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-xs)' }}>
              {ehOnline ? 'Online' : c.bairro} · {c.dia_semana}, {c.horario}
            </div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-xs)' }}>
              Responsável: {c.lider} · {c.telefone_lider}
            </div>
            {c.endereco && (
              <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-xs)' }}>
                {c.endereco}
              </div>
            )}
            <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap', marginTop: 'var(--space-md)' }}>
              <Button variant="tertiary" size="sm" onClick={() => editar(c)}>Editar</Button>
              <Button variant="tertiary" size="sm" onClick={() => apagar(c)}>Apagar</Button>
            </div>
          </Card>
        )
      })}
      {filtradas.length > mostradas.length && (
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Mostrando {mostradas.length} de {filtradas.length}. Use a busca para achar as outras.
        </p>
      )}
    </main>
  )
}