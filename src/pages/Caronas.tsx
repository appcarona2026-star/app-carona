import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { juntar } from '../lib/endereco'
import Button from '../components/Button'
import Card from '../components/Card'
import Avatar from '../components/Avatar'
import Input from '../components/Input'
import Alert from '../components/Alert'
import Chip from '../components/Chip'
import IconeCarro from '../components/IconeCarro'
import { IconeCalendario, IconePino, IconeRelogio, LinhaInfo } from '../components/Icones'
import { capitalizarNome } from '../lib/texto'
import { mesmoBairro } from '../lib/bairro'
import CampoCep from '../components/CampoCep'
import SeletorCulto from '../components/SeletorCulto'
import { descreverCulto, jaPassou, useProximosCultos } from '../lib/cultos'

type Solicitacao = {
  id: string
  carona_id: string
  passageiro_id: string
  qtd_pessoas: number
  mensagem: string | null
  status: string
  perfis: { nome: string; telefone: string } | null
}

type Carona = {
  id: string
  motorista_id: string
  culto_id: string | null
  cultos: { titulo: string; data: string; horario: string; local: string } | null
  bairro: string
  endereco: string
  horario: string
  vagas: number
  perfis: { nome: string; telefone: string } | null
}

const seloMeu: React.CSSProperties = {
  background: 'var(--color-gold-primary)',
  color: '#000',
  borderRadius: 999,
  padding: '0.25rem 0.75rem',
  fontSize: 'var(--text-sm)',
  fontWeight: 700,
}

export default function Caronas() {
  const [caronas, setCaronas] = useState<Carona[]>([])
  const [mostrarForm, setMostrarForm] = useState(false)
  const [cep, setCep] = useState('')
  const [rua, setRua] = useState('')
  const [numero, setNumero] = useState('')
  const [bairro, setBairro] = useState('')
  const [horario, setHorario] = useState('')
  const [vagas, setVagas] = useState(2)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [aberto, setAberto] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(false)
  const [meuId, setMeuId] = useState<string | null>(null)
  const [meuBairro, setMeuBairro] = useState('')
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([])
  const [painel, setPainel] = useState<string | null>(null)
  const [qtdSol, setQtdSol] = useState(1)
  const [msgSol, setMsgSol] = useState('')
  const [agindo, setAgindo] = useState<string | null>(null)
  const [aviso, setAviso] = useState<{ tipo: 'success' | 'error'; texto: string } | null>(null)
  const rolou = useRef(false)
  const [cultoId, setCultoId] = useState<string | null>(null)
  const cultos = useProximosCultos()
  const escolhido = cultoId === null ? (cultos[0]?.id ?? '') : cultoId

  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    const estado = location.state as { abrirForm?: boolean; solicitar?: string } | null
    if (estado?.abrirForm) setMostrarForm(true)
    if (estado?.solicitar) setPainel(estado.solicitar)
  }, [])

  // vindo da tela inicial: leva até a carona escolhida
  useEffect(() => {
    const alvo = (location.state as { solicitar?: string } | null)?.solicitar
    if (alvo && caronas.length > 0 && !rolou.current) {
      rolou.current = true
      document.getElementById(`carona-${alvo}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [caronas.length])

  function mostrarAviso(tipo: 'success' | 'error', texto: string) {
    setAviso({ tipo, texto })
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setTimeout(() => setAviso(null), 7000)
  }

  async function carregar() {
    const { data, error } = await supabase
      .from('caronas')
      .select('id, motorista_id, culto_id, bairro, endereco, horario, vagas, perfis(nome, telefone), cultos(titulo, data, horario, local)')
      .eq('ativa', true)
      .order('horario')
    if (!error && data) {
      const lista = data as unknown as Carona[]
      setCaronas(lista.filter((c) => !c.cultos || !jaPassou(c.cultos.data)))
    }

    const { data: sols } = await supabase
      .from('solicitacoes')
      .select('id, carona_id, passageiro_id, qtd_pessoas, mensagem, status, perfis(nome, telefone)')
      .in('status', ['pendente', 'aceita'])
    setSolicitacoes((sols ?? []) as unknown as Solicitacao[])
  }

  async function enviarSolicitacao(c: Carona) {
    setAgindo(c.id)
    const { error } = await supabase.rpc('solicitar_vaga', { p_carona: c.id, p_qtd: qtdSol, p_msg: msgSol })
    setAgindo(null)
    if (error) {
      mostrarAviso('error', error.message)
      return
    }
    setPainel(null)
    setMsgSol('')
    setQtdSol(1)
    mostrarAviso('success', 'Solicitação enviada. O motorista será avisado.')
    carregar()
  }

  async function responder(s: Solicitacao, aceitar: boolean) {
    if (!aceitar && !window.confirm('Recusar esta solicitação?')) return
    setAgindo(s.id)
    const { error } = await supabase.rpc('responder_solicitacao', { p_solic: s.id, p_aceitar: aceitar })
    setAgindo(null)
    if (error) {
      mostrarAviso('error', error.message)
      carregar()
      return
    }
    mostrarAviso('success', aceitar ? 'Solicitação aceita. O passageiro foi avisado.' : 'Solicitação recusada.')
    carregar()
  }

  async function cancelarSolicitacao(s: Solicitacao) {
    if (!window.confirm('Cancelar a sua solicitação?')) return
    const { error } = await supabase.rpc('cancelar_solicitacao', { p_solic: s.id })
    if (error) {
      mostrarAviso('error', error.message)
      return
    }
    mostrarAviso('success', 'Solicitação cancelada.')
    carregar()
  }

  useEffect(() => {
    carregar()
    supabase.auth.getUser().then(({ data }) => {
      setMeuId(data.user?.id ?? null)
      if (!data.user) return
      supabase
        .from('perfis')
        .select('bairro')
        .eq('id', data.user.id)
        .maybeSingle()
        .then(({ data: perfil }) => setMeuBairro(perfil?.bairro ?? ''))
    })
  }, [])

  useEffect(() => {
    const atualizar = () => {
      if (document.visibilityState === 'visible') carregar()
    }
    const timer = setInterval(atualizar, 30000)
    document.addEventListener('visibilitychange', atualizar)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', atualizar)
    }
  }, [])

  async function encerrar(id: string) {
    if (!window.confirm('Cancelar esta carona? Ela deixa de aparecer para todos.')) return
    setErro('')
    const { data, error } = await supabase.from('caronas').update({ ativa: false }).eq('id', id).select('id')
    if (error || !data || data.length === 0) {
      setErro('Não foi possível cancelar a carona. Tente novamente.')
      console.error(error)
      return
    }
    carregar()
  }

  async function publicar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setSucesso('')
    setCarregando(true)

    const { data: u } = await supabase.auth.getUser()
    if (!u.user) {
      setErro('Usuário não autenticado')
      setCarregando(false)
      return
    }

    const { error } = await supabase.from('caronas').insert({
      motorista_id: u.user.id,
      bairro: bairro.trim(),
      endereco: juntar(rua, numero),
      culto_id: escolhido || null,
      horario,
      vagas,
    })

    if (error) {
      setErro('Não foi possível publicar a carona. Tente novamente.')
      console.error(error)
    } else {
      setSucesso('Carona publicada com sucesso')
      setCep('')
      setRua('')
      setNumero('')
      setBairro('')
      setCultoId(null)
      setHorario('')
      setVagas(2)
      setMostrarForm(false)
      carregar()
      setTimeout(() => setSucesso(''), 4000)
    }
    setCarregando(false)
  }

  // as caronas que saem do bairro da pessoa vão para o topo
  const ordenadas = [...caronas].sort(
    (a, b) => Number(mesmoBairro(b.bairro, meuBairro)) - Number(mesmoBairro(a.bairro, meuBairro)),
  )

  return (
    <main className="pagina">
      <section style={{ marginBottom: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-md)' }}>
          <div>
            <h1>Caronas</h1>
            <p style={{ color: 'var(--color-text-secondary)' }}>
              Veja as vagas oferecidas ou ofereça a sua
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setMostrarForm(!mostrarForm)}>
            {mostrarForm ? '✕ Fechar' : '+ Oferecer'}
          </Button>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate('/ao-vivo')} style={{ marginTop: 'var(--space-md)' }}>
          Caronas ao vivo (motoristas a caminho)
        </Button>
      </section>

      {aviso && (
        <Alert type={aviso.tipo} title={aviso.tipo === 'error' ? 'Erro' : 'Sucesso'} style={{ marginBottom: 'var(--space-lg)' }}>
          {aviso.texto}
        </Alert>
      )}

      {mostrarForm && (
        <Card variant="highlighted" style={{ marginBottom: 'var(--space-lg)' }}>
          <form onSubmit={publicar}>
            <CampoCep
              valor={cep}
              onMudar={setCep}
              onEndereco={(e) => {
                setRua(e.rua)
                setBairro(e.bairro)
              }}
            />

            <Input
              label="Rua"
              value={rua}
              onChange={(e) => setRua(e.target.value)}
              placeholder="Ex: Rua Principal"
              required
              style={{ marginBottom: 'var(--space-md)' }}
            />

            <Input
              label="Número"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              placeholder="Ex: 100"
              style={{ marginBottom: 'var(--space-md)' }}
            />

            <Input
              label="Bairro onde você mora"
              value={bairro}
              onChange={(e) => setBairro(e.target.value)}
              placeholder="Ex: Centro"
              required
              style={{ marginBottom: 'var(--space-md)' }}
            />

            <SeletorCulto cultos={cultos} valor={escolhido} onMudar={setCultoId} />

            <Input
              label="Horário de saída"
              type="time"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              required
              style={{ marginBottom: 'var(--space-md)' }}
            />

            <Input
              label="Número de vagas"
              type="number"
              min={1}
              max={8}
              value={vagas}
              onChange={(e) => setVagas(Number(e.target.value))}
              required
              style={{ marginBottom: 'var(--space-md)' }}
            />

            {erro && <Alert type="error" title="Erro" style={{ marginBottom: 'var(--space-md)' }}>{erro}</Alert>}
            {sucesso && <Alert type="success" title="Sucesso" style={{ marginBottom: 'var(--space-md)' }}>{sucesso}</Alert>}

            <Button
              variant="primary"
              size="lg"
              fullWidth
              type="submit"
              isLoading={carregando}
            >
              {carregando ? 'Publicando...' : 'Publicar carona'}
            </Button>
          </form>
        </Card>
      )}

      <div style={{ marginBottom: 'var(--space-md)' }}>
        <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-md)' }}>
          Vagas disponíveis ({caronas.length})
        </h2>
      </div>

      {caronas.length === 0 ? (
        <Card variant="highlighted" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
          <IconeCarro size={48} cor="var(--color-gold-primary)" style={{ margin: '0 auto', marginBottom: 'var(--space-md)' }} />
          <p style={{ color: 'var(--color-text-secondary)' }}>Nenhuma carona disponível no momento</p>
          <p style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--text-sm)' }}>
            Seja o primeiro a oferecer uma carona para a comunidade!
          </p>
        </Card>
      ) : (
        <div className="lista">
          {ordenadas.map((c) => {
            const nome = capitalizarNome(c.perfis?.nome ?? 'Motorista')
            const tel = (c.perfis?.telefone ?? '').replace(/\D/g, '')
            const minha = c.motorista_id === meuId
            const msg = encodeURIComponent(`Olá, ${nome}! Vi sua carona do ${c.bairro} às ${c.horario.slice(0, 5)} no app. Ainda tem vaga?`)

            const minhaSolic = solicitacoes.find(
              (s) => s.carona_id === c.id && s.passageiro_id === meuId,
            )
            const recebidas = minha ? solicitacoes.filter((s) => s.carona_id === c.id) : []

            return (
              <div key={c.id} id={`carona-${c.id}`}>
              <Card variant="default">
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                  <Avatar initial={nome} size="md" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-weight-bold)', marginBottom: 'var(--space-xs)' }}>
                      {nome}
                    </div>
                    <LinhaInfo icone={<IconePino size={16} />}>
                      Sai do bairro <strong>{c.bairro}</strong>
                    </LinhaInfo>
                    <LinhaInfo icone={<IconeRelogio size={16} />}>
                      às <strong>{c.horario.slice(0, 5)}</strong>
                    </LinhaInfo>
                    {c.cultos && (
                      <LinhaInfo icone={<IconeCalendario size={16} />}>
                        {c.cultos.titulo}: <strong>{descreverCulto(c.cultos)}</strong>
                      </LinhaInfo>
                    )}
                  </div>
                </div>

                <div style={{ marginBottom: 'var(--space-md)', display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                  <Chip label={`${c.vagas} ${c.vagas === 1 ? 'vaga' : 'vagas'}`} />
                  {minha && <span style={seloMeu}>Sua carona</span>}
                  {!minha && meuBairro && mesmoBairro(c.bairro, meuBairro) && <Chip label="No seu bairro" />}
                </div>

                {aberto === c.id && (
                  <Alert type="info" style={{ marginBottom: 'var(--space-md)' }}>
                    <strong>Local de saída:</strong> {c.endereco}
                  </Alert>
                )}

                {!minha && minhaSolic && (
                  <Alert type={minhaSolic.status === 'aceita' ? 'success' : 'info'} style={{ marginBottom: 'var(--space-md)' }}>
                    {minhaSolic.status === 'aceita'
                      ? `Vaga confirmada para ${minhaSolic.qtd_pessoas} ${minhaSolic.qtd_pessoas === 1 ? 'pessoa' : 'pessoas'}.`
                      : 'Solicitação enviada. Aguardando a resposta do motorista.'}
                  </Alert>
                )}

                {!minha && !minhaSolic && painel === c.id && (
                  <div style={{ marginBottom: 'var(--space-md)' }}>
                    <Input
                      label="Quantas pessoas?"
                      type="number"
                      min={1}
                      max={Math.max(c.vagas, 1)}
                      value={qtdSol}
                      onChange={(e) => setQtdSol(Number(e.target.value))}
                      style={{ marginBottom: 'var(--space-md)' }}
                    />
                    <Input
                      label="Mensagem para o motorista (opcional)"
                      value={msgSol}
                      onChange={(e) => setMsgSol(e.target.value)}
                      placeholder="Ex: Estarei na esquina da praça"
                      style={{ marginBottom: 'var(--space-md)' }}
                    />
                    <Button variant="primary" size="md" fullWidth isLoading={agindo === c.id} onClick={() => enviarSolicitacao(c)}>
                      Enviar solicitação
                    </Button>
                  </div>
                )}

                {minha && recebidas.length > 0 && (
                  <div style={{ marginBottom: 'var(--space-md)' }}>
                    <div style={{ fontWeight: 'var(--font-weight-bold)', marginBottom: 'var(--space-sm)' }}>
                      Solicitações ({recebidas.length})
                    </div>
                    {recebidas.map((s) => {
                      const quem = capitalizarNome(s.perfis?.nome ?? 'Passageiro')
                      const telP = (s.perfis?.telefone ?? '').replace(/\D/g, '')
                      const msgP = encodeURIComponent(`Olá, ${quem}! Sobre a carona do ${c.bairro} às ${c.horario.slice(0, 5)}.`)
                      return (
                        <Card key={s.id} variant="default" style={{ marginBottom: 'var(--space-sm)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-md)', marginBottom: 'var(--space-sm)' }}>
                            <strong>{quem}</strong>
                            <Chip label={`${s.qtd_pessoas} ${s.qtd_pessoas === 1 ? 'pessoa' : 'pessoas'}`} />
                          </div>
                          {s.mensagem && (
                            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-sm)' }}>
                              “{s.mensagem}”
                            </p>
                          )}
                          {s.status === 'pendente' ? (
                            <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                              <Button variant="primary" size="sm" isLoading={agindo === s.id} onClick={() => responder(s, true)}>
                                Aceitar
                              </Button>
                              <Button variant="secondary" size="sm" onClick={() => responder(s, false)}>
                                Recusar
                              </Button>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap', alignItems: 'center' }}>
                              <Chip label="Confirmada" />
                              {telP && (
                                <Button variant="whatsapp" size="sm" onClick={() => window.open(`https://wa.me/55${telP}?text=${msgP}`, '_blank')}>
                                  Falar no WhatsApp
                                </Button>
                              )}
                            </div>
                          )}
                        </Card>
                      )
                    })}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                  <Button
                    variant={aberto === c.id ? 'secondary' : 'tertiary'}
                    size="sm"
                    onClick={() => setAberto(aberto === c.id ? null : c.id)}
                  >
                    {aberto === c.id ? 'Ocultar' : 'Ver'} endereço
                  </Button>

                  {!minha && !minhaSolic && c.vagas > 0 && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setPainel(painel === c.id ? null : c.id)
                        setQtdSol(1)
                        setMsgSol('')
                      }}
                    >
                      {painel === c.id ? 'Fechar' : 'Solicitar vaga'}
                    </Button>
                  )}

                  {!minha && !minhaSolic && c.vagas === 0 && <Chip label="Lotada" />}

                  {!minha && minhaSolic && (
                    <Button variant="secondary" size="sm" onClick={() => cancelarSolicitacao(minhaSolic)}>
                      Cancelar solicitação
                    </Button>
                  )}

                  {minha && (
                    <Button variant="secondary" size="sm" onClick={() => encerrar(c.id)}>
                      Cancelar carona
                    </Button>
                  )}

                  {tel && !minha && (
                    <a
                      href={`https://wa.me/55${tel}?text=${msg}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ textDecoration: 'none', flex: 1, minWidth: '120px' }}
                    >
                      <Button variant="whatsapp" size="sm" fullWidth>
                        Chamar
                      </Button>
                    </a>
                  )}
                </div>
              </Card>
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}
