import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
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
type Item = Celula & { km: number | null }

const caixa = { display: 'block', width: '100%', padding: 12, margin: '6px 0 10px', borderRadius: 10, border: '1px solid #ccc', fontSize: 16, boxSizing: 'border-box' as const }
const cartao = { background: '#fff', border: '1px solid #ddd7ca', borderRadius: 14, padding: 14, margin: '0 0 12px' }
const botao = { padding: '10px 14px', fontSize: 16, borderRadius: 10, border: '1px solid #ddd7ca', background: '#fff', cursor: 'pointer', textDecoration: 'none', color: '#1c1a16', display: 'inline-block' }

function distanciaKm(a: [number, number], b: [number, number]) {
  const r = (g: number) => (g * Math.PI) / 180
  const dLat = r(b[0] - a[0])
  const dLng = r(b[1] - a[1])
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLng / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

export default function Celulas() {
  const [celulas, setCelulas] = useState<Celula[]>([])
  const [lista, setLista] = useState<Item[]>([])
  const [endereco, setEndereco] = useState('')
  const [erro, setErro] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [buscou, setBuscou] = useState(false)
  const divMapa = useRef<HTMLDivElement>(null)
  const mapaRef = useRef<L.Map | null>(null)
  const grupoRef = useRef<L.LayerGroup | null>(null)
  const usuarioRef = useRef<L.CircleMarker | null>(null)

  useEffect(() => {
    supabase.from('celulas').select('*').order('nome').then(({ data }) => {
      const dados = (data ?? []) as Celula[]
      setCelulas(dados)
      setLista(dados.map((c) => ({ ...c, km: null })))
    })
  }, [])

  useEffect(() => {
    const mapa = L.map(divMapa.current!).setView([-21.1775, -47.8103], 12)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(mapa)
    mapaRef.current = mapa
    return () => {
      mapa.remove()
      mapaRef.current = null
      grupoRef.current = null
      usuarioRef.current = null
    }
  }, [])

  useEffect(() => {
    const mapa = mapaRef.current
    if (!mapa) return
    grupoRef.current?.remove()
    const grupo = L.layerGroup().addTo(mapa)
    celulas.forEach((c) => {
      if (c.latitude == null || c.longitude == null) return
      const marcador = L.circleMarker([c.latitude, c.longitude], { radius: 9, color: '#8a6414', fillColor: '#d4a437', fillOpacity: 0.9 })
      const texto = document.createElement('div')
      texto.textContent = `${c.nome} · ${c.bairro ?? ''}`
      marcador.bindPopup(texto)
      marcador.addTo(grupo)
    })
    grupoRef.current = grupo
  }, [celulas])

  function aplicar(coords: [number, number]) {
    const itens: Item[] = celulas.map((c) => ({
      ...c,
      km: c.latitude != null && c.longitude != null ? distanciaKm(coords, [c.latitude, c.longitude]) : null,
    }))
    itens.sort((a, b) => (a.km ?? 1e9) - (b.km ?? 1e9))
    setLista(itens)
    setBuscou(true)

    const mapa = mapaRef.current
    if (!mapa) return
    usuarioRef.current?.remove()
    usuarioRef.current = L.circleMarker(coords, { radius: 9, color: '#1d5fa8', fillColor: '#1d5fa8', fillOpacity: 0.9 })
      .addTo(mapa)
      .bindTooltip('Você')
    const perto = itens[0]
    if (perto && perto.latitude != null && perto.longitude != null) {
      mapa.fitBounds(L.latLngBounds([coords, [perto.latitude, perto.longitude]]), { padding: [40, 40] })
    } else {
      mapa.setView(coords, 14)
    }
  }

  async function buscarEndereco(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    if (endereco.trim().length < 5) {
      setErro('Digite seu endereço, com rua e número.')
      return
    }
    setBuscando(true)
    try {
      const consulta = /ribeir/i.test(endereco) ? endereco : `${endereco}, Ribeirão Preto, SP`
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(consulta)}`)
      const d = await r.json()
      if (!d.length) {
        setErro('Não encontrei esse endereço. Tente com rua, número e bairro.')
        return
      }
      aplicar([parseFloat(d[0].lat), parseFloat(d[0].lon)])
    } catch {
      setErro('Não foi possível buscar o endereço agora. Tente de novo.')
    } finally {
      setBuscando(false)
    }
  }

  function usarLocalizacao() {
    setErro('')
    navigator.geolocation.getCurrentPosition(
      (pos) => aplicar([pos.coords.latitude, pos.coords.longitude]),
      () => setErro('Não foi possível pegar sua localização. Digite o endereço.'),
    )
  }

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 20 }}>
      <h1 style={{ margin: 0 }}>Encontrar célula</h1>
      <p>Digite seu endereço e veja a célula mais perto da sua casa.</p>

      <form onSubmit={buscarEndereco}>
        <label>Seu endereço
          <input style={caixa} value={endereco} onChange={(e) => setEndereco(e.target.value)} placeholder="Ex.: Rua Exemplo, 100, Centro" />
        </label>
        {erro && <p role="alert" style={{ color: '#b00020' }}>{erro}</p>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          <button disabled={buscando} style={{ ...botao, background: '#8a6414', color: '#fff', border: 0 }}>
            {buscando ? 'Buscando...' : 'Buscar célula'}
          </button>
          <button type="button" style={botao} onClick={usarLocalizacao}>Usar minha localização</button>
        </div>
      </form>

      <div style={{ isolation: 'isolate', borderRadius: 14, overflow: 'hidden', border: '1px solid #ddd7ca', marginBottom: 16 }}>
        <div ref={divMapa} style={{ height: 280 }} />
      </div>

      <h2>{buscou ? 'Células por distância' : 'Todas as células'}</h2>
      {lista.map((c, i) => {
        const tel = (c.telefone_lider ?? '').replace(/\D/g, '')
        const msg = encodeURIComponent(`Olá, ${c.lider}! Encontrei a ${c.nome} pelo app e gostaria de participar.`)
        return (
          <div key={c.id} style={cartao}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <strong>{c.nome}</strong>
              {buscou && i === 0 && c.km != null && (
                <span style={{ background: '#e8c26a', color: '#3a2800', borderRadius: 999, padding: '2px 10px', fontWeight: 700, fontSize: 13 }}>Mais próxima</span>
              )}
            </div>
            <div>{c.bairro} · {c.dia_semana}, {c.horario}</div>
            <div>Líder: {c.lider}</div>
            {c.endereco && <div>{c.endereco}</div>}
            {c.km != null && <div style={{ fontWeight: 700 }}>{c.km.toFixed(1).replace('.', ',')} km de você</div>}
            {tel && (
              <a style={{ ...botao, background: '#1f8a4c', color: '#fff', border: 0, marginTop: 10 }} href={`https://wa.me/55${tel}?text=${msg}`} target="_blank" rel="noreferrer">
                Falar com o líder
              </a>
            )}
          </div>
        )
      })}
    </main>
  )
}