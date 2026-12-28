import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { supabase } from '../lib/supabase'
import { localizarEndereco } from '../lib/endereco'
import CampoCep from '../components/CampoCep'
import Input from '../components/Input'
import Button from '../components/Button'
import Card from '../components/Card'
import Alert from '../components/Alert'
import Chip from '../components/Chip'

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
  modalidade: string | null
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
  const [mostrarBusca, setMostrarBusca] = useState(false)
  const [modo, setModo] = useState<'presencial' | 'online'>('presencial')
  const divMapa = useRef<HTMLDivElement>(null)
  const mapaRef = useRef<L.Map | null>(null)
  const grupoRef = useRef<L.LayerGroup | null>(null)
  const usuarioRef = useRef<L.CircleMarker | null>(null)

  useEffect(() => {
    supabase.from('celulas').select('*').order('nome').then(({ data }) => {
      const dados = (data ?? []) as Celula[]
      setCelulas(dados)
      setLista(dados.filter((c) => c.modalidade !== 'online').map((c) => ({ ...c, km: null })))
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

  useEffect(() => {
    if (modo === 'presencial') setTimeout(() => mapaRef.current?.invalidateSize(), 50)
  }, [modo])

  const online = celulas.filter((c) => c.modalidade === 'online')

  function aplicar(coords: [number, number]) {
    const itens: Item[] = celulas.filter((c) => c.modalidade !== 'online').map((c) => ({
      ...c,
      km: c.latitude != null && c.longitude != null ? distanciaKm(coords, [c.latitude, c.longitude]) : null,
    }))
    itens.sort((a, b) => (a.km ?? 1e9) - (b.km ?? 1e9))
    setLista(itens)
    setBuscou(true)
    setMostrarBusca(false)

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
      <section style={{ marginBottom: 'var(--space-lg)' }}>
        <h1>Células</h1>
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Encontre uma célula presencial perto de você ou uma célula online
        </p>
      </section>

      <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
        <Button variant={modo === 'presencial' ? 'primary' : 'secondary'} size="md" fullWidth onClick={() => setModo('presencial')}>
          Presencial
        </Button>
        <Button variant={modo === 'online' ? 'primary' : 'secondary'} size="md" fullWidth onClick={() => setModo('online')}>
          Online
        </Button>
      </div>

      {modo === 'presencial' && (
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={() => setMostrarBusca(!mostrarBusca)}
          style={{ marginBottom: 'var(--space-lg)' }}
        >
          {mostrarBusca ? '✕ Fechar' : buscou ? 'Buscar de novo' : 'Encontrar célula'}
        </Button>
      )}

      {modo === 'presencial' && mostrarBusca && (
        <Card variant="highlighted" style={{ marginBottom: 'var(--space-lg)' }}>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-md)' }}>
            Digite o CEP da sua casa para ver a célula mais próxima.
          </p>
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

            {erro && <Alert type="error" title="Erro" style={{ marginBottom: 'var(--space-md)' }}>{erro}</Alert>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
              <Button variant="primary" size="md" fullWidth type="submit" isLoading={buscando}>
                {buscando ? 'Buscando...' : 'Buscar célula'}
              </Button>
              <Button variant="primary" size="md" fullWidth type="button" onClick={usarLocalizacao}>
                Usar minha localização
              </Button>
              {salvo && (
                <Button variant="primary" size="md" fullWidth type="button" onClick={() => aplicar(salvo)}>
                  Usar meu endereço salvo
                </Button>
              )}
            </div>
          </form>
        </Card>
      )}

      {/* o mapa fica sempre montado (escondido nas células online) */}
      <div style={{ display: modo === 'presencial' ? 'block' : 'none' }}>
      <div className="mapa-caixa">
        <div ref={divMapa} className="mapa" />
      </div>

      </div>

      {modo === 'presencial' && (
        <>
      <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-md)' }}>
        {buscou ? 'Células por distância' : 'Todas as células'}
      </h2>
      {lista.map((c, i) => {
        const tel = (c.telefone_lider ?? '').replace(/\D/g, '')
        const msg = encodeURIComponent(`Olá, ${c.lider}! Encontrei a ${c.nome} pelo app e gostaria de participar.`)
        return (
          <Card key={c.id} variant="default" style={{ marginBottom: 'var(--space-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-md)', marginBottom: 'var(--space-sm)' }}>
              <div style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-weight-bold)' }}>{c.nome}</div>
              {buscou && i === 0 && c.km != null && <Chip label="Mais próxima" />}
            </div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-xs)' }}>
              {c.bairro} · {c.dia_semana}, {c.horario}
            </div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-xs)' }}>
              Líder: {c.lider}
            </div>
            {c.endereco && (
              <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-xs)' }}>
                {c.endereco}
              </div>
            )}
            {c.km != null && (
              <div style={{ fontWeight: 'var(--font-weight-bold)', marginBottom: 'var(--space-md)' }}>
                {c.km.toFixed(1).replace('.', ',')} km de você
              </div>
            )}
            {tel && (
              <Button
                variant="whatsapp"
                size="sm"
                fullWidth
                onClick={() => window.open(`https://wa.me/55${tel}?text=${msg}`, '_blank')}
                style={{ marginTop: 'var(--space-sm)' }}
              >
                Falar com o líder
              </Button>
            )}
          </Card>
        )
      })}
        </>
      )}

      {modo === 'online' && (
        <>
          <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-md)' }}>
            Células online ({online.length})
          </h2>
          {online.length === 0 && (
            <Card variant="highlighted" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
              <p style={{ color: 'var(--color-text-secondary)' }}>Nenhuma célula online cadastrada no momento.</p>
            </Card>
          )}
          {online.map((c) => {
            const tel = (c.telefone_lider ?? '').replace(/\D/g, '')
            const msg = encodeURIComponent(`Olá, ${c.lider}! Encontrei a ${c.nome} pelo app e gostaria de participar.`)
            return (
              <Card key={c.id} variant="default" style={{ marginBottom: 'var(--space-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-md)', marginBottom: 'var(--space-sm)' }}>
                  <div style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-weight-bold)' }}>{c.nome}</div>
                  <Chip label="Online" />
                </div>
                <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-xs)' }}>
                  {c.dia_semana}, {c.horario}
                </div>
                <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-md)' }}>
                  Responsável: {c.lider}
                </div>
                {tel && (
                  <Button
                    variant="whatsapp"
                    size="sm"
                    fullWidth
                    onClick={() => window.open(`https://wa.me/55${tel}?text=${msg}`, '_blank')}
                  >
                    Falar com o responsável
                  </Button>
                )}
              </Card>
            )
          })}
        </>
      )}
    </main>
  )
}