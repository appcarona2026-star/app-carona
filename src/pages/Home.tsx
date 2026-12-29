import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { carregarProximosCultos, descreverCulto, diaSemana, formatarData, jaPassou, type Culto } from '../lib/cultos'
import { capitalizarNome } from '../lib/texto'
import Button from '../components/Button'
import Avatar from '../components/Avatar'
import InstalarApp from '../components/InstalarApp'
import IconeCarro from '../components/IconeCarro'
import { IconeCalendario, IconeGrupo, IconePino, IconeRelogio } from '../components/Icones'
import logoIgreja from '../assets/logo-carvalhos-256.png'
import fotoIgreja from '../assets/igreja-noite.jpg'
import '../styles/home.css'

type CaronaResumo = {
  id: string
  motorista_id: string
  bairro: string
  horario: string
  vagas: number
  perfis: { nome: string; telefone: string; foto_url: string | null } | null
  cultos: { titulo: string; data: string } | null
}

export default function Home() {
  const navigate = useNavigate()
  const [meuId, setMeuId] = useState<string | null>(null)
  const [nome, setNome] = useState('')
  const [foto, setFoto] = useState<string | null>(null)
  const [proximoCulto, setProximoCulto] = useState<Culto | null>(null)
  const [caronas, setCaronas] = useState<CaronaResumo[]>([])

  useEffect(() => {
    async function carregar() {
      const { data: u } = await supabase.auth.getUser()
      if (!u.user) return
      setMeuId(u.user.id)

      const { data } = await supabase.from('perfis').select('nome, foto_url').eq('id', u.user.id).single()
      if (data) {
        setNome(capitalizarNome(data.nome || ''))
        setFoto(data.foto_url || null)
      }

      // Próximo culto cadastrado pelo responsável (painel > Gerenciar cultos)
      const cultos = await carregarProximosCultos(1)
      setProximoCulto(cultos[0] ?? null)

      // Caronas disponíveis (as 3 primeiras, sem as de cultos que já passaram)
      const { data: lista } = await supabase
        .from('caronas')
        .select('id, motorista_id, bairro, horario, vagas, perfis(nome, telefone, foto_url), cultos(titulo, data)')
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

  const primeiroNome = nome ? nome.split(' ')[0] : 'Irmão(ã)'

  function solicitar(c: CaronaResumo) {
    const tel = (c.perfis?.telefone ?? '').replace(/\D/g, '')
    if (!tel) return
    const motorista = capitalizarNome(c.perfis?.nome ?? 'Motorista')
    const msg = encodeURIComponent(
      `Olá, ${motorista}! Vi sua carona do ${c.bairro} às ${c.horario.slice(0, 5)} no app e gostaria de uma vaga.`,
    )
    window.open(`https://wa.me/55${tel}?text=${msg}`, '_blank')
  }

  return (
    <main className="home">
      {/* Cabeçalho com a foto da igreja */}
      <section className="hero">
        <img className="hero-foto" src={fotoIgreja} alt="" aria-hidden="true" />
        <div className="hero-degrade" />
        <div className="hero-conteudo">
          <div className="hero-topo">
            <img className="hero-logo" src={logoIgreja} alt="Carvalhos de Justiça" />
            <span className="hero-divisor" />
            <span className="hero-marca">Oak Church Global</span>
          </div>
          <div className="hero-saudacao">
            <Avatar src={foto || undefined} initial={nome} size="lg" verified />
            <div>
              <p>Bem-vindo de volta</p>
              <h1>{primeiroNome}</h1>
            </div>
          </div>
        </div>
      </section>

      <div className="home-conteudo">
        <InstalarApp />

        {/* Próximo culto (cadastrado pelo responsável) */}
        {proximoCulto && (
          <div className="culto-faixa">
            <IconeCalendario size={22} cor="var(--color-gold-primary, #d4af37)" />
            <div className="culto-faixa-texto">
              <span className="culto-faixa-rotulo">Próximo culto</span>
              <span>
                {proximoCulto.titulo} · {descreverCulto(proximoCulto)}
              </span>
              <span style={{ color: 'var(--color-text-secondary, #c4bca8)' }}>{proximoCulto.local}</span>
            </div>
          </div>
        )}

        {/* Título */}
        <section className="home-titulo">
          <IconeGrupo size={34} />
          <span className="home-titulo-linha" />
          <div>
            <h2>Encontre ou ofereça uma carona</h2>
            <p>Conecte-se com irmãos da igreja e vão juntos.</p>
          </div>
        </section>

        {/* Dois cartões principais */}
        <section className="acoes-grid">
          <div className="acao-card">
            <IconePino size={46} cor="var(--color-gold-primary, #d4af37)" />
            <h3>Encontrar carona</h3>
            <p>Veja caronas disponíveis e solicite uma vaga.</p>
            <Button variant="primary" size="md" fullWidth onClick={() => navigate('/pedir', { state: { abrirForm: true } })}>
              Pedir
            </Button>
          </div>

          <div className="acao-card">
            <IconeCarro size={46} cor="var(--color-gold-primary, #d4af37)" />
            <h3>Oferecer carona</h3>
            <p>Compartilhe sua viagem e leve alguém com você.</p>
            <Button variant="primary" size="md" fullWidth onClick={() => navigate('/caronas', { state: { abrirForm: true } })}>
              Oferecer
            </Button>
          </div>
        </section>

        {/* Caronas disponíveis */}
        <section>
          <div className="caronas-cabecalho">
            <h2>
              <IconeCarro size={30} cor="var(--color-gold-primary, #d4af37)" />
              Caronas disponíveis
            </h2>
            {caronas.length > 0 && (
              <button className="ver-todas" onClick={() => navigate('/caronas')}>
                Ver todas <span aria-hidden="true">›</span>
              </button>
            )}
          </div>
          <p className="caronas-sub">Caronas de irmãos da igreja para os próximos encontros.</p>

          {caronas.length === 0 ? (
            <div className="sem-caronas">
              <IconeCarro size={44} cor="var(--color-gold-primary, #d4af37)" />
              <h3>Ainda não temos caronas disponíveis.</h3>
              <p>Que tal oferecer uma carona e ajudar alguém a chegar ao seu destino?</p>
              <Button variant="primary" size="md" onClick={() => navigate('/caronas', { state: { abrirForm: true } })}>
                Oferecer carona
              </Button>
            </div>
          ) : (
            caronas.map((c) => {
              const motorista = capitalizarNome(c.perfis?.nome ?? 'Motorista')
              const minha = c.motorista_id === meuId
              const quando = c.cultos
                ? `${diaSemana(c.cultos.data).slice(0, 3)}, ${formatarData(c.cultos.data)} · ${c.horario.slice(0, 5)}`
                : c.horario.slice(0, 5)
              return (
                <article className="carona-card" key={c.id}>
                  <Avatar src={c.perfis?.foto_url || undefined} initial={motorista} size="md" />
                  <span className="carona-divisor" />
                  <div className="carona-info">
                    <h3 className="carona-nome">{motorista}</h3>
                    <div className="carona-linha">
                      <IconePino size={16} />
                      <span>{c.bairro} → {c.cultos?.titulo ?? 'Igreja'}</span>
                    </div>
                    <div className="carona-linha">
                      <IconeRelogio size={16} />
                      <span>{quando}</span>
                      <IconeGrupo size={16} />
                      <span className="carona-vagas">{c.vagas} {c.vagas === 1 ? 'vaga' : 'vagas'}</span>
                    </div>
                  </div>
                  <button className="carona-botao" onClick={() => (minha ? navigate('/caronas') : solicitar(c))}>
                    {minha ? 'Ver detalhes' : 'Solicitar'}
                  </button>
                </article>
              )
            })
          )}
        </section>
      </div>
    </main>
  )
}
