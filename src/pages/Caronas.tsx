import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { supabase } from '../lib/supabase'
import { localizarEndereco } from '../lib/endereco'
import CampoCep from '../components/CampoCep'
import Input from '../components/Input'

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

// Cores dos pinos do mapa: vêm do tema (src/styles/tema.css)
function cor(variavel: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(variavel).trim()
}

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
  const [cep, setCep] = useState('')
  const [rua, setRua] = useState('')
  const [numero, setNumero] = useState('')
  const [bairro, setBairro] = useState('')
  const [cidade, setCidade] = useState('Ribeirão Preto')
  const [uf, setUf] = useState('SP')
  const [salvo, setSalvo] = useState<[number, number] | null>(null)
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
    supabase
      .from('enderecos_usuarios')
      .select('latitude, longitude')
      .maybeSingle()
      .then(({ data }) => {
        if (data && data.latitude !== null && data.longitude !== null) {
          setSalvo([data.latitude, data.longitude])
        }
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
      const marcador = L.circleMarker([c.latitude, c.longitude], {
        radius: 9,
        color: cor('--cor-pino-celula-borda') || '#8a6414',
        fillColor: cor('--cor-pino-celula') || '#d4a437',
        fillOpacity: 0.9,
      })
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
    const azul = cor('--cor-pino-voce') || '#1d5fa8'
    usuarioRef.current = L.circleMarker(coords, { radius: 9, color: azul, fillColor: azul, fillOpacity: 0.9 })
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
    if (rua.trim().length < 3 || bairro.trim().length < 2) {
      setErro('Digite o CEP, ou preencha a rua e o bairro.')
      return
    }
    setBuscando(true)
    try {
      const achou = await localizarEndereco({ rua, numero, bairro, cidade, uf })
      if (!achou) {
        setErro('Não encontrei esse endereço. Confira o CEP e o número, ou use "Usar minha localização".')
        return
      }
      aplicar([achou.lat, achou.lng])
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
      () => setErro('Não foi possível pegar sua localização. Digite o CEP.'),
    )
  }

  return (
    <main className="pagina">
      <h1>Encontrar célula</h1>
      <p>Digite o CEP da sua casa e veja a célula mais perto de você.</p>

      <form onSubmit={buscarEndereco}>
        <CampoCep
          valor={cep}
          onMudar={setCep}
          onEndereco={(e) => {
            setRua(e.rua)
            setBairro(e.bairro)
            setCidade(e.cidade)
            setUf(e.uf)
          }}
        />
        <Input
          label="Rua"
          value={rua}
          onChange={(e) => setRua(e.target.value)}
          style={{ marginBottom: 'var(--space-md)' }}
        />
        <Input
          label="Número"
          value={numero}
          onChange={(e) => setNumero(e.target.value)}
          style={{ marginBottom: 'var(--space-md)' }}
        />
        <Input
          label="Bairro"
          value={bairro}
          onChange={(e) => setBairro(e.target.value)}
          style={{ marginBottom: 'var(--space-md)' }}
        />
        {erro && <p role="alert" className="erro">{erro}</p>}
        <div className="acoes acoes-folga">
          <button disabled={buscando} className="botao botao-principal">
            {buscando ? 'Buscando...' : 'Buscar célula'}
          </button>
          <button type="button" className="botao" onClick={usarLocalizacao}>Usar minha localização</button>
          {salvo && (
            <button type="button" className="botao" onClick={() => aplicar(salvo)}>Usar meu endereço salvo</button>
          )}
        </div>
      </form>

      <div className="mapa-caixa">
        <div ref={divMapa} className="mapa" />
      </div>

      <h2>{buscou ? 'Células por distância' : 'Todas as células'}</h2>
      {lista.map((c, i) => {
        const tel = (c.telefone_lider ?? '').replace(/\D/g, '')
        const msg = encodeURIComponent(`Olá, ${c.lider}! Encontrei a ${c.nome} pelo app e gostaria de participar.`)
        return (
          <div key={c.id} className="cartao">
            <div className="linha-topo">
              <strong>{c.nome}</strong>
              {buscou && i === 0 && c.km != null && <span className="selo">Mais próxima</span>}
            </div>
            <div>{c.bairro} · {c.dia_semana}, {c.horario}</div>
            <div>Líder: {c.lider}</div>
            {c.endereco && <div>{c.endereco}</div>}
            {c.km != null && <div className="negrito">{c.km.toFixed(1).replace('.', ',')} km de você</div>}
            {tel && (
              <div className="acoes">
                <a className="botao botao-whatsapp" href={`https://wa.me/55${tel}?text=${msg}`} target="_blank" rel="noreferrer">
                  Falar com o líder
                </a>
              </div>
            )}
          </div>
        )
      })}
    </main>
  )
}