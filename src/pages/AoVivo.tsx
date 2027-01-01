import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { supabase } from '../lib/supabase'
import { descreverCulto, useProximosCultos } from '../lib/cultos'
import { distanciaKm } from '../lib/geo'
import { comecar, parar, posicaoAtual, useRastreamento, type EstadoRastreio } from '../lib/rastreamento'
import { capitalizarNome } from '../lib/texto'
import Button from '../components/Button'
import Card from '../components/Card'
import Chip from '../components/Chip'
import Alert from '../components/Alert'
import Input from '../components/Input'
import Avatar from '../components/Avatar'
import SeletorCulto from '../components/SeletorCulto'
import { IconeCalendario, IconeGrupo, IconePino, IconeRelogio, LinhaInfo } from '../components/Icones'

type Sessao = {
  id: string
  motorista_id: string
  culto_id: string
  vagas: number
  desvio_max_m: number
  regiao_lat: number | null
  regiao_lng: number | null
  atualizado_em: string
  perfis: { nome: string; foto_url: string | null } | null
  cultos: { titulo: string; data: string; horario: string } | null
}

const EXPIRA_MS = 120000 // sem atualização por 2 minutos: some da lista e do mapa
const CENTRO: [number, number] = [-21.1775, -47.8103]

const ROTULO_ESTADO: Record<EstadoRastreio, string> = {
  parado: 'Compartilhamento parado',
  iniciando: 'Obtendo sua localização...',
  ok: 'Localização atualizada',
  instavel: 'Conexão instável. Tentando enviar de novo',
  'sem-conexao': 'Sem conexão. Sua posição não está sendo enviada',
  'sem-gps': 'GPS indisponível',
  negado: 'Permissão de localização negada',
}

function cor(variavel: string, reserva: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(variavel).trim() || reserva
}

function ha(iso: string | Date, agora: number) {
  const s = Math.max(0, Math.round((agora - new Date(iso).getTime()) / 1000))
  if (s < 60) return `há ${s} s`
  return `há ${Math.round(s / 60)} min`
}

export default function AoVivo() {
  const navigate = useNavigate()
  const cultos = useProximosCultos()
  const rastreio = useRastreamento()

  const [modo, setModo] = useState<'procurar' | 'dirigir'>('procurar')
  const [cultoId, setCultoId] = useState<string | null>(null)
  const [sessoes, setSessoes] = useState<Sessao[]>([])
  const [minha, setMinha] = useState<Sessao | null>(null)
  const [agora, setAgora] = useState(Date.now())
  const [selecionada, setSelecionada] = useState<string | null>(null)
  const [salvo, setSalvo] = useState<[number, number] | null>(null)

  // formulário do motorista
  const [cultoM, setCultoM] = useState<string | null>(null)
  const [vagas, setVagas] = useState(2)
  const [desvio, setDesvio] = useState(1000)
  const [confirma, setConfirma] = useState(false)
  const [autoriza, setAutoriza] = useState(false)
  const [iniciando, setIniciando] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')

  const divMapa = useRef<HTMLDivElement>(null)
  const mapaRef = useRef<L.Map | null>(null)
  const grupoRef = useRef<L.LayerGroup | null>(null)
  const circulos = useRef<Record<string, L.Circle>>({})
  const meuIdRef = useRef<string | null>(null)

  const escolhido = cultoId === null ? (cultos[0]?.id ?? '') : cultoId
  const escolhidoM = cultoM === null ? (cultos[0]?.id ?? '') : cultoM

  async function carregar() {
    const { data } = await supabase
      .from('sessoes_ao_vivo')
      .select('id, motorista_id, culto_id, vagas, desvio_max_m, regiao_lat, regiao_lng, atualizado_em, perfis(nome, foto_url), cultos(titulo, data, horario)')
      .eq('status', 'ativa')
    const todas = (data ?? []) as unknown as Sessao[]
    const eu = meuIdRef.current
    setMinha(todas.find((s) => s.motorista_id === eu) ?? null)
    setSessoes(todas.filter((s) => s.motorista_id !== eu))
  }

  useEffect(() => {
    let canal: ReturnType<typeof supabase.channel> | null = null
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return
      meuIdRef.current = data.user.id
      await carregar()
      const { data: end } = await supabase.from('enderecos_usuarios').select('latitude, longitude').maybeSingle()
      if (end && end.latitude !== null && end.longitude !== null) setSalvo([end.latitude, end.longitude])
      canal = supabase
        .channel(`ao-vivo-${Math.random().toString(36).slice(2)}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'sessoes_ao_vivo' }, carregar)
        .subscribe()
    })
    const recarga = setInterval(carregar, 15000)
    const relogio = setInterval(() => setAgora(Date.now()), 10000)
    return () => {
      clearInterval(recarga)
      clearInterval(relogio)
      if (canal) supabase.removeChannel(canal)
    }
  }, [])

  // motoristas do culto escolhido que ainda estão enviando a posição
  const visiveis = sessoes.filter(
    (s) =>
      s.culto_id === escolhido &&
      s.vagas > 0 &&
      agora - new Date(s.atualizado_em).getTime() < EXPIRA_MS &&
      s.regiao_lat !== null &&
      s.regiao_lng !== null,
  )

  // ---------- mapa ----------
  useEffect(() => {
    if (modo !== 'procurar' || !divMapa.current) return
    const mapa = L.map(divMapa.current).setView(CENTRO, 12)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(mapa)
    mapaRef.current = mapa
    return () => {
      mapa.remove()
      mapaRef.current = null
      grupoRef.current = null
      circulos.current = {}
    }
  }, [modo])

  useEffect(() => {
    const mapa = mapaRef.current
    if (!mapa) return
    grupoRef.current?.remove()
    const grupo = L.layerGroup().addTo(mapa)
    circulos.current = {}
    const pontos: [number, number][] = []
    const ouro = cor('--color-gold-primary', '#d4af37')

    visiveis.forEach((s) => {
      const p: [number, number] = [s.regiao_lat as number, s.regiao_lng as number]
      pontos.push(p)
      const c = L.circle(p, {
        radius: 450,
        color: ouro,
        weight: s.id === selecionada ? 3 : 1.5,
        fillColor: ouro,
        fillOpacity: s.id === selecionada ? 0.4 : 0.2,
      })
      const dica = document.createElement('div')
      dica.textContent = `${capitalizarNome(s.perfis?.nome ?? 'Motorista')} · ${s.vagas} ${s.vagas === 1 ? 'vaga' : 'vagas'}`
      c.bindTooltip(dica)
      c.on('click', () => setSelecionada(s.id))
      c.addTo(grupo)
      circulos.current[s.id] = c
    })

    if (salvo) {
      pontos.push(salvo)
      L.circleMarker(salvo, { radius: 8, color: '#1d5fa8', fillColor: '#1d5fa8', fillOpacity: 0.9 })
        .bindTooltip('Você')
        .addTo(grupo)
    }
    grupoRef.current = grupo
    if (pontos.length > 0 && !selecionada) {
      mapa.fitBounds(L.latLngBounds(pontos), { padding: [40, 40], maxZoom: 14 })
    }
  }, [visiveis.map((s) => `${s.id}:${s.regiao_lat}:${s.regiao_lng}:${s.vagas}`).join('|'), selecionada, salvo, modo])

  useEffect(() => {
    if (!selecionada) return
    const c = circulos.current[selecionada]
    if (c && mapaRef.current) mapaRef.current.flyTo(c.getLatLng(), 14)
    document.getElementById(`sessao-${selecionada}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [selecionada])

  // ---------- motorista ----------
  async function iniciar() {
    setErro('')
    setAviso('')
    if (!escolhidoM) {
      setErro('Escolha o culto para onde você vai.')
      return
    }
    if (!confirma || !autoriza) {
      setErro('Marque as duas confirmações para continuar.')
      return
    }
    setIniciando(true)
    try {
      const pos = await posicaoAtual()
      const { data, error } = await supabase.rpc('iniciar_sessao_ao_vivo', {
        p_culto: escolhidoM,
        p_vagas: vagas,
        p_desvio: desvio,
        p_lat: pos.lat,
        p_lng: pos.lng,
      })
      if (error) throw new Error(error.message)
      await comecar(data as string, pos)
      await carregar()
      setAviso('Você está disponível. Deixe o app aberto e a tela acesa para continuar aparecendo.')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível iniciar agora.')
    } finally {
      setIniciando(false)
    }
  }

  async function retomar() {
    if (!minha) return
    setErro('')
    try {
      const pos = await posicaoAtual()
      await comecar(minha.id, pos)
      await supabase.rpc('atualizar_sessao_ao_vivo', { p_sessao: minha.id, p_lat: pos.lat, p_lng: pos.lng })
      await carregar()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível retomar agora.')
    }
  }

  async function ajustarVagas(delta: number) {
    if (!minha) return
    const novo = Math.min(8, Math.max(0, minha.vagas + delta))
    const { error } = await supabase.rpc('atualizar_sessao_ao_vivo', { p_sessao: minha.id, p_vagas: novo })
    if (error) setErro(error.message)
    await carregar()
  }

  async function encerrar() {
    if (!minha) return
    if (!window.confirm('Encerrar a disponibilidade? Você deixa de aparecer para os passageiros.')) return
    parar()
    const { error } = await supabase.rpc('encerrar_sessao_ao_vivo', { p_sessao: minha.id })
    if (error) setErro(error.message)
    else setAviso('Disponibilidade encerrada. Sua localização exata foi apagada.')
    await carregar()
  }

  const compartilhando = rastreio.sessaoId !== null && rastreio.estado !== 'parado'

  return (
    <main className="pagina">
      <section style={{ marginBottom: 'var(--space-lg)' }}>
        <h1>Caronas ao vivo</h1>
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Motoristas que estão indo para a igreja agora e podem buscar alguém no caminho.
        </p>
      </section>

      <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
        <Button variant={modo === 'procurar' ? 'primary' : 'secondary'} size="md" fullWidth onClick={() => setModo('procurar')}>
          Procurar carona
        </Button>
        <Button variant={modo === 'dirigir' ? 'primary' : 'secondary'} size="md" fullWidth onClick={() => setModo('dirigir')}>
          Estou indo e posso levar
        </Button>
      </div>

      {erro && <Alert type="error" title="Erro" style={{ marginBottom: 'var(--space-lg)' }}>{erro}</Alert>}
      {aviso && <Alert type="success" title="Pronto" style={{ marginBottom: 'var(--space-lg)' }}>{aviso}</Alert>}

      {modo === 'procurar' && (
        <>
          <SeletorCulto cultos={cultos} valor={escolhido} onMudar={(id) => { setCultoId(id); setSelecionada(null) }} rotulo="Culto" semOutro />
          {cultos.length === 0 && (
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-lg)' }}>
              Nenhum culto cadastrado. Peça ao responsável para cadastrar.
            </p>
          )}

          <div className="mapa-caixa">
            <div ref={divMapa} className="mapa" />
          </div>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', margin: 'var(--space-sm) 0 var(--space-lg)' }}>
            Os círculos mostram só a região aproximada de cada motorista. A localização exata só é liberada depois que ele aceitar a sua carona.
          </p>

          <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-md)' }}>
            Motoristas disponíveis ({visiveis.length})
          </h2>

          {visiveis.length === 0 ? (
            <Card variant="highlighted" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
              <p style={{ color: 'var(--color-text-secondary)' }}>Nenhum motorista disponível agora para este culto.</p>
              <p style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--text-sm)' }}>
                Você também pode ver as caronas combinadas ou fazer um pedido.
              </p>
              <div style={{ display: 'flex', gap: 'var(--space-sm)', justifyContent: 'center', flexWrap: 'wrap', marginTop: 'var(--space-md)' }}>
                <Button variant="secondary" size="sm" onClick={() => navigate('/caronas')}>Ver caronas combinadas</Button>
                <Button variant="secondary" size="sm" onClick={() => navigate('/pedir')}>Fazer um pedido</Button>
              </div>
            </Card>
          ) : (
            visiveis.map((s) => {
              const nome = capitalizarNome(s.perfis?.nome ?? 'Motorista')
              const km = salvo ? distanciaKm(salvo, [s.regiao_lat as number, s.regiao_lng as number]) : null
              return (
                <div key={s.id} id={`sessao-${s.id}`} onClick={() => setSelecionada(s.id)} style={{ cursor: 'pointer', marginBottom: 'var(--space-md)' }}>
                  <Card variant={s.id === selecionada ? 'highlighted' : 'default'}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                      <Avatar src={s.perfis?.foto_url || undefined} initial={nome} size="md" />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-weight-bold)' }}>{nome}</div>
                      </div>
                      <Chip label={`${s.vagas} ${s.vagas === 1 ? 'vaga' : 'vagas'}`} />
                    </div>
                    {s.cultos && (
                      <LinhaInfo icone={<IconeCalendario size={16} />}>
                        {s.cultos.titulo}: <strong>{descreverCulto(s.cultos)}</strong>
                      </LinhaInfo>
                    )}
                    <LinhaInfo icone={<IconePino size={16} />}>
                      Região aproximada{km !== null ? ` · a cerca de ${km.toFixed(1).replace('.', ',')} km de você` : ''}
                    </LinhaInfo>
                    <LinhaInfo icone={<IconeGrupo size={16} />}>
                      Aceita buscar até {s.desvio_max_m >= 1000 ? `${s.desvio_max_m / 1000} km` : `${s.desvio_max_m} m`} fora do caminho
                    </LinhaInfo>
                    <LinhaInfo icone={<IconeRelogio size={16} />}>
                      Localização atualizada {ha(s.atualizado_em, agora)}
                    </LinhaInfo>
                  </Card>
                </div>
              )
            })
          )}
        </>
      )}

      {modo === 'dirigir' && (
        <>
          {minha ? (
            <Card variant="highlighted" style={{ marginBottom: 'var(--space-lg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                <h2 style={{ fontSize: 'var(--text-lg)', margin: 0 }}>Você está disponível</h2>
                <Chip label={compartilhando ? ROTULO_ESTADO[rastreio.estado] : 'Compartilhamento parado'} />
              </div>

              {minha.cultos && (
                <LinhaInfo icone={<IconeCalendario size={16} />}>
                  {minha.cultos.titulo}: <strong>{descreverCulto(minha.cultos)}</strong>
                </LinhaInfo>
              )}
              <LinhaInfo icone={<IconeRelogio size={16} />}>
                {rastreio.ultimoEnvio ? `Última posição enviada ${ha(rastreio.ultimoEnvio, agora)}` : 'Nenhuma posição enviada ainda'}
              </LinhaInfo>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', margin: 'var(--space-sm) 0 var(--space-md)' }}>
                Os passageiros veem só a região aproximada (um círculo de uns 500 m). Mantenha o app aberto e a tela acesa: com a tela bloqueada o celular para de enviar a posição.
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                <span style={{ fontWeight: 'var(--font-weight-bold)' }}>Vagas: {minha.vagas}</span>
                <Button variant="secondary" size="sm" onClick={() => ajustarVagas(-1)}>−</Button>
                <Button variant="secondary" size="sm" onClick={() => ajustarVagas(1)}>+</Button>
              </div>

              {!compartilhando && (
                <Button variant="primary" size="md" fullWidth onClick={retomar} style={{ marginBottom: 'var(--space-sm)' }}>
                  Retomar compartilhamento
                </Button>
              )}
              <Button variant="primary" size="lg" fullWidth onClick={encerrar}>
                Encerrar disponibilidade
              </Button>
            </Card>
          ) : (
            <Card variant="highlighted" style={{ marginBottom: 'var(--space-lg)' }}>
              <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-sm)' }}>Ficar disponível para caronas ao vivo</h2>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-lg)' }}>
                Use quando já estiver a caminho da igreja e puder buscar alguém no trajeto. Quem pedir carona só será aceito se você quiser.
              </p>

              <SeletorCulto cultos={cultos} valor={escolhidoM} onMudar={setCultoM} rotulo="Para qual culto você vai?" semOutro />

              <Input
                label="Vagas no carro"
                type="number"
                min={1}
                max={8}
                value={vagas}
                onChange={(e) => setVagas(Number(e.target.value))}
                style={{ marginBottom: 'var(--space-md)' }}
              />

              <div style={{ marginBottom: 'var(--space-md)' }}>
                <div style={{ fontWeight: 'var(--font-weight-bold)', marginBottom: 'var(--space-sm)' }}>Até onde aceita sair do caminho?</div>
                <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                  {[500, 1000, 2000].map((m) => (
                    <Button key={m} type="button" variant={desvio === m ? 'primary' : 'secondary'} size="md" fullWidth onClick={() => setDesvio(m)}>
                      {m >= 1000 ? `${m / 1000} km` : `${m} m`}
                    </Button>
                  ))}
                </div>
              </div>

              <label style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'flex-start', marginBottom: 'var(--space-sm)' }}>
                <input type="checkbox" checked={confirma} onChange={(e) => setConfirma(e.target.checked)} style={{ marginTop: 4 }} />
                <span>Confirmo que estou realmente disponível para buscar passageiros.</span>
              </label>
              <label style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'flex-start', marginBottom: 'var(--space-lg)' }}>
                <input type="checkbox" checked={autoriza} onChange={(e) => setAutoriza(e.target.checked)} style={{ marginTop: 4 }} />
                <span>
                  Autorizo compartilhar minha localização aproximada enquanto estiver disponível. A posição exata não aparece para os outros e é apagada quando eu encerrar.
                </span>
              </label>

              <Button variant="primary" size="lg" fullWidth isLoading={iniciando} onClick={iniciar}>
                {iniciando ? 'Obtendo localização...' : 'Iniciar disponibilidade'}
              </Button>
            </Card>
          )}
        </>
      )}
    </main>
  )
}
