import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Button from '../components/Button'
import Card from '../components/Card'
import Chip from '../components/Chip'

type Notificacao = {
  id: string
  tipo: string
  titulo: string
  texto: string
  link: string | null
  lida: boolean
  criado_em: string
}

function quando(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}

export default function Notificacoes() {
  const navigate = useNavigate()
  const [lista, setLista] = useState<Notificacao[]>([])
  const [carregando, setCarregando] = useState(true)

  async function carregar() {
    const { data } = await supabase
      .from('notificacoes')
      .select('id, tipo, titulo, texto, link, lida, criado_em')
      .order('criado_em', { ascending: false })
      .limit(50)
    setLista((data ?? []) as Notificacao[])
    setCarregando(false)
  }

  useEffect(() => {
    carregar()
    const timer = setInterval(carregar, 30000)
    window.addEventListener('notificacoes-atualizadas', carregar)
    return () => {
      clearInterval(timer)
      window.removeEventListener('notificacoes-atualizadas', carregar)
    }
  }, [])

  async function abrir(n: Notificacao) {
    if (!n.lida) {
      await supabase.from('notificacoes').update({ lida: true }).eq('id', n.id)
      window.dispatchEvent(new Event('notificacoes-atualizadas'))
    }
    navigate(n.link ?? '/caronas')
  }

  async function marcarTodas() {
    await supabase.from('notificacoes').update({ lida: true }).eq('lida', false)
    window.dispatchEvent(new Event('notificacoes-atualizadas'))
    carregar()
  }

  const naoLidas = lista.filter((n) => !n.lida).length

  return (
    <main className="pagina">
      <section style={{ marginBottom: 'var(--space-lg)' }}>
        <h1>Notificações</h1>
        <p style={{ color: 'var(--color-text-secondary)' }}>
          {naoLidas > 0 ? `Você tem ${naoLidas} ${naoLidas === 1 ? 'aviso novo' : 'avisos novos'}` : 'Nenhum aviso novo'}
        </p>
      </section>

      {naoLidas > 0 && (
        <Button variant="secondary" size="sm" onClick={marcarTodas} style={{ marginBottom: 'var(--space-lg)' }}>
          Marcar todas como lidas
        </Button>
      )}

      {!carregando && lista.length === 0 && (
        <Card variant="highlighted" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
          <p style={{ color: 'var(--color-text-secondary)' }}>Você ainda não tem notificações.</p>
          <p style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--text-sm)' }}>
            Avisaremos quando alguém solicitar uma vaga ou responder ao seu pedido.
          </p>
        </Card>
      )}

      {lista.map((n) => (
        <div key={n.id} onClick={() => abrir(n)} style={{ cursor: 'pointer', marginBottom: 'var(--space-md)' }}>
          <Card variant={n.lida ? 'default' : 'highlighted'}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-md)', marginBottom: 'var(--space-xs)' }}>
              <strong>{n.titulo}</strong>
              {!n.lida && <Chip label="Nova" />}
            </div>
            <p style={{ margin: 0, marginBottom: 'var(--space-xs)' }}>{n.texto}</p>
            <span style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>{quando(n.criado_em)}</span>
          </Card>
        </div>
      ))}
    </main>
  )
}
