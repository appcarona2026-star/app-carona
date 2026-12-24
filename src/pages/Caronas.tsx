import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { juntar } from '../lib/endereco'
import Button from '../components/Button'
import Card from '../components/Card'
import Avatar from '../components/Avatar'
import Input from '../components/Input'
import Alert from '../components/Alert'
import Chip from '../components/Chip'
import CampoCep from '../components/CampoCep'
import SeletorCulto from '../components/SeletorCulto'
import { descreverCulto, jaPassou, useProximosCultos } from '../lib/cultos'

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
  const [cultoId, setCultoId] = useState<string | null>(null)
  const cultos = useProximosCultos()
  const escolhido = cultoId === null ? (cultos[0]?.id ?? '') : cultoId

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
  }

  useEffect(() => {
    carregar()
    supabase.auth.getUser().then(({ data }) => setMeuId(data.user?.id ?? null))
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

  return (
    <main className="pagina">
      <section style={{ marginBottom: 'var(--space-lg)' }}>
        <h1>Oferecer Carona</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-lg)' }}>
          Compartilhe sua viagem e conecte com membros da comunidade
        </p>
      </section>

      <Button
        variant="primary"
        size="lg"
        fullWidth
        onClick={() => setMostrarForm(!mostrarForm)}
        style={{ marginBottom: 'var(--space-lg)' }}
      >
        {mostrarForm ? '✕ Cancelar' : '+ Oferecer carona'}
      </Button>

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
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold-primary)" strokeWidth="1.5" style={{ margin: '0 auto', marginBottom: 'var(--space-md)' }}>
            <path d="M18 8h1a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-10a4 4 0 0 1 4-4h1" />
            <circle cx="7" cy="20" r="2" />
            <circle cx="17" cy="20" r="2" />
            <path d="M6 8V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
          </svg>
          <p style={{ color: 'var(--color-text-secondary)' }}>Nenhuma carona disponível no momento</p>
          <p style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--text-sm)' }}>
            Seja o primeiro a oferecer uma carona para a comunidade!
          </p>
        </Card>
      ) : (
        <div className="lista">
          {caronas.map((c) => {
            const nome = c.perfis?.nome ?? 'Motorista'
            const tel = (c.perfis?.telefone ?? '').replace(/\D/g, '')
            const minha = c.motorista_id === meuId
            const msg = encodeURIComponent(`Olá, ${nome}! Vi sua carona do ${c.bairro} às ${c.horario.slice(0, 5)} no app. Ainda tem vaga?`)

            return (
              <Card key={c.id} variant="default">
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                  <Avatar initial={nome} size="md" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-weight-bold)', marginBottom: 'var(--space-xs)' }}>
                      {nome}
                    </div>
                    <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: '0.25rem' }}>
                      📍 Sai do bairro <strong>{c.bairro}</strong>
                    </div>
                    <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: '0.25rem' }}>
                      🕘 às <strong>{c.horario.slice(0, 5)}</strong>
                    </div>
                    {c.cultos && (
                      <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
                        📅 {c.cultos.titulo}: <strong>{descreverCulto(c.cultos)}</strong>
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ marginBottom: 'var(--space-md)', display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                  <Chip label={`${c.vagas} ${c.vagas === 1 ? 'vaga' : 'vagas'}`} />
                  {minha && <Chip label="Sua carona" />}
                </div>

                {aberto === c.id && (
                  <Alert type="info" style={{ marginBottom: 'var(--space-md)' }}>
                    <strong>Local de saída:</strong> {c.endereco}
                  </Alert>
                )}

                <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                  <Button
                    variant={aberto === c.id ? 'secondary' : 'tertiary'}
                    size="sm"
                    onClick={() => setAberto(aberto === c.id ? null : c.id)}
                  >
                    {aberto === c.id ? 'Ocultar' : 'Ver'} endereço
                  </Button>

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
            )
          })}
        </div>
      )}
    </main>
  )
}