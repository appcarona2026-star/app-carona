import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { carregarProximosCultos, jaPassou, type Culto } from '../lib/cultos'
import Button from '../components/Button'
import Card from '../components/Card'
import Avatar from '../components/Avatar'
import Chip from '../components/Chip'

type CaronaResumo = {
  id: string
  bairro: string
  horario: string
  vagas: number
  perfis: { nome: string } | null
  cultos: { data: string } | null
}

// Função para capitalizar cada palavra
function capitalizarPalavras(texto: string): string {
  return texto
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

// Função para extrair primeiro nome
function extrairPrimeiroNome(nomeCompleto: string): string {
  return nomeCompleto.split(' ')[0]
}

// Data do culto (AAAA-MM-DD) por extenso, em pt-BR
function formatarDataCulto(data: string): string {
  const [a, m, d] = data.split('-').map(Number)
  const texto = new Date(a, m - 1, d).toLocaleDateString('pt-BR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

// Função para formatar hora (HH:MM:SS -> HH:MM)
function formatarHora(hora: string): string {
  return hora.slice(0, 5)
}

export default function Home() {
  const navigate = useNavigate()
  const [nome, setNome] = useState('')
  const [foto, setFoto] = useState<string | null>(null)
  const [proximoCulto, setProximoCulto] = useState<Culto | null>(null)
  const [caronas, setCaronas] = useState<CaronaResumo[]>([])

  useEffect(() => {
    async function carregar() {
      const { data: u } = await supabase.auth.getUser()
      if (!u.user) return

      const { data } = await supabase
        .from('perfis')
        .select('nome, foto_url')
        .eq('id', u.user.id)
        .single()

      if (data) {
        setNome(capitalizarPalavras(data.nome || ''))
        setFoto(data.foto_url || null)
      }

      // Próximo culto cadastrado pelo responsável (painel > Gerenciar cultos)
      const cultos = await carregarProximosCultos(1)
      setProximoCulto(cultos[0] ?? null)

      // Caronas disponíveis (as 3 primeiras, sem as de cultos que já passaram)
      const { data: lista } = await supabase
        .from('caronas')
        .select('id, bairro, horario, vagas, perfis(nome), cultos(data)')
        .eq('ativa', true)
        .order('horario')
        .limit(20)
      const abertas = ((lista ?? []) as unknown as CaronaResumo[]).filter(
        (c) => !c.cultos || !jaPassou(c.cultos.data),
      )
      setCaronas(abertas.slice(0, 3))
    }

    carregar()
  }, [])

  const handleOferecer = () => navigate('/caronas')

  return (
    <main className="pagina" style={{ paddingBottom: `calc(var(--bottom-nav-height) + var(--safe-inset-bottom) + var(--space-lg))` }}>
      {/* Cabeçalho com Saudação */}
      <section style={{ marginBottom: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
          <Avatar src={foto || undefined} initial={nome} size="lg" verified />
          <div>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>Bem-vindo de volta</p>
            <h1 style={{ fontSize: 'var(--text-2xl)', margin: '0.25rem 0 0' }}>
              {nome ? extrairPrimeiroNome(nome) : 'Irmão(ã)'}
            </h1>
          </div>
        </div>
      </section>

      {/* Próximo Culto em Destaque */}
      {proximoCulto && (
        <Card variant="highlighted">
          <div style={{ marginBottom: 'var(--space-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-sm)' }}>
              <h2 style={{ fontSize: 'var(--text-lg)', margin: 0 }}>{proximoCulto.titulo}</h2>
              <Chip label="Próximo" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: '0.5rem', color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              {formatarDataCulto(proximoCulto.data)}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: '0.5rem', color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              {formatarHora(proximoCulto.horario)}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {proximoCulto.local}
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            fullWidth
            onClick={handleOferecer}
            style={{ marginTop: 'var(--space-md)' }}
          >
            Ver caronas disponíveis
          </Button>
        </Card>
      )}

      {/* Ações Rápidas */}
      <section style={{ marginBottom: 'var(--space-xl)', marginTop: 'var(--space-xl)' }}>
        <h3 style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-md)' }}>O que você quer fazer?</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
          <Card>
            <div style={{ textAlign: 'center', paddingBottom: 'var(--space-md)' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold-primary)" strokeWidth="1.5" style={{ margin: '0 auto', marginBottom: 'var(--space-sm)' }}>
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <h4 style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-md)' }}>Preciso de Carona</h4>
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => navigate('/pedir')}
              >
                Pedir
              </Button>
            </div>
          </Card>

          <Card>
            <div style={{ textAlign: 'center', paddingBottom: 'var(--space-md)' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold-primary)" strokeWidth="1.5" style={{ margin: '0 auto', marginBottom: 'var(--space-sm)' }}>
                <path d="M18 8h1a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-10a4 4 0 0 1 4-4h1" />
                <circle cx="7" cy="20" r="2" />
                <circle cx="17" cy="20" r="2" />
                <path d="M6 8V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
              </svg>
              <h4 style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-md)' }}>Ofereço Carona</h4>
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={handleOferecer}
              >
                Oferecer
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Caronas disponíveis */}
      <section>
        <h3 style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-md)' }}>Caronas disponíveis</h3>
        {caronas.length === 0 ? (
          <Card>
            <div style={{ textAlign: 'center', color: 'var(--color-text-secondary)', padding: 'var(--space-lg)' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: '0 auto', marginBottom: 'var(--space-md)', opacity: 0.5 }}>
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <p>Nenhuma carona disponível no momento</p>
              <p style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-sm)' }}>
                Seja o primeiro a oferecer uma carona!
              </p>
            </div>
          </Card>
        ) : (
          <Card>
            {caronas.map((c, i) => (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 'var(--space-md)',
                  paddingBottom: i < caronas.length - 1 ? 'var(--space-md)' : 0,
                  marginBottom: i < caronas.length - 1 ? 'var(--space-md)' : 'var(--space-lg)',
                  borderBottom: i < caronas.length - 1 ? '1px solid var(--color-border-gold)' : 'none',
                }}
              >
                <div>
                  <div style={{ fontWeight: 'var(--font-weight-bold)' }}>{c.perfis?.nome ?? 'Motorista'}</div>
                  <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
                    {c.bairro} · {formatarHora(c.horario)}
                  </div>
                </div>
                <Chip label={`${c.vagas} ${c.vagas === 1 ? 'vaga' : 'vagas'}`} />
              </div>
            ))}
            <Button variant="secondary" size="sm" fullWidth onClick={handleOferecer}>
              Ver todas as caronas
            </Button>
          </Card>
        )}
      </section>
    </main>
  )
}