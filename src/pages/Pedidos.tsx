import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Button from '../components/Button'
import Card from '../components/Card'
import Avatar from '../components/Avatar'
import Input from '../components/Input'
import Alert from '../components/Alert'
import Chip from '../components/Chip'
import SeletorCulto from '../components/SeletorCulto'
import { IconeCalendario, IconePino, IconeRelogio, LinhaInfo } from '../components/Icones'
import { capitalizarNome } from '../lib/texto'
import { descreverCulto, jaPassou, useProximosCultos } from '../lib/cultos'

type Pedido = {
  id: string
  passageiro_id: string
  culto_id: string | null
  cultos: { titulo: string; data: string; horario: string; local: string } | null
  bairro: string
  horario: string
  qtd_pessoas: number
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

export default function Pedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [mostrarForm, setMostrarForm] = useState(false)
  const [bairro, setBairro] = useState('')
  const [horario, setHorario] = useState('')
  const [qtd, setQtd] = useState(1)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [meuId, setMeuId] = useState<string | null>(null)
  const [cultoId, setCultoId] = useState<string | null>(null)
  const cultos = useProximosCultos()
  const escolhido = cultoId === null ? (cultos[0]?.id ?? '') : cultoId
  const cultoEscolhido = cultos.find((c) => c.id === escolhido)

  async function carregar() {
    const { data, error } = await supabase
      .from('pedidos')
      .select('id, passageiro_id, culto_id, bairro, horario, qtd_pessoas, perfis(nome, telefone), cultos(titulo, data, horario, local)')
      .eq('ativo', true)
      .order('horario')
    if (!error && data) {
      const lista = data as unknown as Pedido[]
      setPedidos(lista.filter((p) => !p.cultos || !jaPassou(p.cultos.data)))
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

  async function cancelar(id: string) {
    if (!window.confirm('Cancelar este pedido? Ele deixa de aparecer para todos.')) return
    setErro('')
    const { data, error } = await supabase.from('pedidos').update({ ativo: false }).eq('id', id).select('id')
    if (error || !data || data.length === 0) {
      setErro('Não foi possível cancelar o pedido. Tente novamente.')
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

    const { error } = await supabase.from('pedidos').insert({
      passageiro_id: u.user.id,
      bairro: bairro.trim(),
      horario: cultoEscolhido ? cultoEscolhido.horario.slice(0, 5) : horario,
      culto_id: cultoEscolhido ? cultoEscolhido.id : null,
      qtd_pessoas: qtd,
    })

    if (error) {
      setErro('Não foi possível publicar o pedido. Tente novamente.')
      console.error(error)
    } else {
      setSucesso('Pedido publicado. Aguarde motoristas responderem')
      setBairro('')
      setCultoId(null)
      setHorario('')
      setQtd(1)
      setMostrarForm(false)
      carregar()
      setTimeout(() => setSucesso(''), 4000)
    }
    setCarregando(false)
  }

  return (
    <main className="pagina">
      <section style={{ marginBottom: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-md)' }}>
          <div>
            <h1>Pedir carona</h1>
            <p style={{ color: 'var(--color-text-secondary)' }}>
              Precisa de carona? Faça o seu pedido. Quer ajudar? Veja quem precisa.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setMostrarForm(!mostrarForm)}>
            {mostrarForm ? '✕ Fechar' : '+ Pedir'}
          </Button>
        </div>
      </section>

      {mostrarForm && (
        <Card variant="highlighted" style={{ marginBottom: 'var(--space-lg)' }}>
          <form onSubmit={publicar}>
            <Input
              label="Seu bairro"
              value={bairro}
              onChange={(e) => setBairro(e.target.value)}
              placeholder="Ex: Vila Nova"
              required
              style={{ marginBottom: 'var(--space-md)' }}
            />

            <SeletorCulto cultos={cultos} valor={escolhido} onMudar={setCultoId} rotulo="Para qual culto você vai?" />

            {!cultoEscolhido && (
              <Input
                label="Horário do culto"
                type="time"
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
                required
                style={{ marginBottom: 'var(--space-md)' }}
              />
            )}

            <Input
              label="Quantas pessoas"
              type="number"
              min={1}
              max={8}
              value={qtd}
              onChange={(e) => setQtd(Number(e.target.value))}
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
              {carregando ? 'Publicando...' : 'Publicar pedido'}
            </Button>
          </form>
        </Card>
      )}

      {!mostrarForm && erro && <Alert type="error" title="Erro" style={{ marginBottom: 'var(--space-md)' }}>{erro}</Alert>}
      {!mostrarForm && sucesso && <Alert type="success" title="Sucesso" style={{ marginBottom: 'var(--space-md)' }}>{sucesso}</Alert>}

      <div style={{ marginBottom: 'var(--space-md)' }}>
        <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-md)' }}>
          Pedidos abertos ({pedidos.length})
        </h2>
      </div>

      {pedidos.length === 0 ? (
        <Card variant="highlighted" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold-primary)" strokeWidth="1.5" style={{ margin: '0 auto', marginBottom: 'var(--space-md)' }}>
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <p style={{ color: 'var(--color-text-secondary)' }}>Nenhum pedido de carona no momento</p>
          <p style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--text-sm)' }}>
            Precisa de carona? Toque em &quot;+ Pedir&quot;.
          </p>
        </Card>
      ) : (
        <div className="lista">
          {pedidos.map((p) => {
            const nome = capitalizarNome(p.perfis?.nome ?? 'Irmão(ã)')
            const tel = (p.perfis?.telefone ?? '').replace(/\D/g, '')
            const meu = p.passageiro_id === meuId
            const msg = encodeURIComponent(`Olá, ${nome}! Vi seu pedido de carona pelo app. Posso te levar do ${p.bairro} às ${p.horario.slice(0, 5)}.`)

            return (
              <Card key={p.id} variant="default">
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                  <Avatar initial={nome} size="md" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-weight-bold)', marginBottom: 'var(--space-xs)' }}>
                      {nome}
                    </div>
                    <LinhaInfo icone={<IconePino size={16} />}>
                      Precisa do bairro <strong>{p.bairro}</strong>
                    </LinhaInfo>
                    {p.cultos ? (
                      <LinhaInfo icone={<IconeCalendario size={16} />}>
                        {p.cultos.titulo}: <strong>{descreverCulto(p.cultos)}</strong>
                      </LinhaInfo>
                    ) : (
                      <LinhaInfo icone={<IconeRelogio size={16} />}>
                        Para o culto às <strong>{p.horario.slice(0, 5)}</strong>
                      </LinhaInfo>
                    )}
                  </div>
                </div>

                <div style={{ marginBottom: 'var(--space-md)', display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                  <Chip label={`${p.qtd_pessoas} ${p.qtd_pessoas === 1 ? 'pessoa' : 'pessoas'}`} />
                  {meu && <span style={seloMeu}>Seu pedido</span>}
                </div>

                {meu && (
                  <Button variant="secondary" size="sm" fullWidth onClick={() => cancelar(p.id)}>
                    Cancelar pedido
                  </Button>
                )}

                {tel && !meu && (
                  <Button
                    variant="whatsapp"
                    size="sm"
                    fullWidth
                    onClick={() => window.open(`https://wa.me/55${tel}?text=${msg}`, '_blank')}
                  >
                    Posso levar
                  </Button>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </main>
  )
}
