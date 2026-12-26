import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Button from '../components/Button'
import Card from '../components/Card'
import Avatar from '../components/Avatar'
import Input from '../components/Input'
import Alert from '../components/Alert'
import Chip from '../components/Chip'
import { capitalizarNome } from '../lib/texto'

type Cadastro = {
  id: string
  nome: string
  telefone: string
  bairro: string | null
  aprovado: boolean
  admin: boolean
}

export default function Aprovacoes() {
  const navigate = useNavigate()
  const [lista, setLista] = useState<Cadastro[]>([])
  const [erro, setErro] = useState('')
  const [codigo, setCodigo] = useState('')
  const [novoCodigo, setNovoCodigo] = useState('')
  const [aviso, setAviso] = useState('')

  async function carregar() {
    const { data } = await supabase
      .from('perfis')
      .select('id, nome, telefone, bairro, aprovado, admin')
      .order('criado_em', { ascending: false })
    setLista((data ?? []) as Cadastro[])
  }

  async function carregarCodigo() {
    const { data } = await supabase.rpc('ver_convite')
    setCodigo((data as string | null) ?? '')
  }

  useEffect(() => {
    carregar()
    carregarCodigo()
  }, [])

  async function trocarCodigo(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setAviso('')
    const { error } = await supabase.rpc('trocar_convite', { novo: novoCodigo })
    if (error) {
      setErro('Não foi possível trocar o código: ' + error.message)
      return
    }
    setNovoCodigo('')
    setAviso('Código trocado. Avise a comunidade.')
    carregarCodigo()
  }

  async function definir(id: string, valor: boolean) {
    setErro('')
    const { error } = await supabase.rpc('aprovar_cadastro', { alvo: id, valor })
    if (error) setErro('Não foi possível atualizar: ' + error.message)
    else carregar()
  }

  function abrirWhats(c: Cadastro) {
    const tel = c.telefone.replace(/\D/g, '')
    const msg = encodeURIComponent(`Olá, ${c.nome}! Recebi seu cadastro no app de caronas e estou confirmando que é você.`)
    window.open(`https://wa.me/55${tel}?text=${msg}`, '_blank')
  }

  const pendentes = lista.filter((c) => !c.aprovado)
  const aprovados = lista.filter((c) => c.aprovado)

  function cartao(c: Cadastro, pendente: boolean) {
    return (
      <Card key={c.id} variant="default" style={{ marginBottom: 'var(--space-md)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
          <Avatar initial={c.nome} size="md" />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-sm)', alignItems: 'center', marginBottom: 'var(--space-xs)' }}>
              <span style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-weight-bold)' }}>{capitalizarNome(c.nome)}</span>
              {c.admin && <Chip label="Responsável" />}
            </div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
              {c.telefone}{c.bairro ? ` · ${c.bairro}` : ''}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
          {pendente && (
            <>
              <Button variant="primary" size="sm" onClick={() => definir(c.id, true)}>Aprovar</Button>
              <Button variant="whatsapp" size="sm" onClick={() => abrirWhats(c)}>Confirmar no WhatsApp</Button>
            </>
          )}
          {!pendente && !c.admin && (
            <Button variant="tertiary" size="sm" onClick={() => definir(c.id, false)}>Revogar acesso</Button>
          )}
        </div>
      </Card>
    )
  }

  return (
    <main className="pagina">
      <section style={{ marginBottom: 'var(--space-lg)' }}>
        <h1>Painel do responsável</h1>
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Confirme quem é a pessoa antes de aprovar. Só membros devem entrar.
        </p>
      </section>

      <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap', marginBottom: 'var(--space-xl)' }}>
        <Button variant="secondary" size="md" onClick={() => navigate('/admin/cultos')}>Gerenciar cultos</Button>
        <Button variant="secondary" size="md" onClick={() => navigate('/admin/celulas')}>Gerenciar células</Button>
      </div>

      {erro && <Alert type="error" title="Erro" style={{ marginBottom: 'var(--space-lg)' }}>{erro}</Alert>}

      <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-md)' }}>Código de convite</h2>
      <Card variant="highlighted" style={{ marginBottom: 'var(--space-xl)' }}>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-md)' }}>
          Quem digitar este código no cadastro entra sem precisar de aprovação.
        </p>
        <div style={{
          fontSize: 'var(--text-lg)',
          fontWeight: 'var(--font-weight-bold)',
          letterSpacing: '0.08em',
          color: 'var(--color-gold-primary)',
          marginBottom: 'var(--space-lg)',
        }}>
          {codigo || '...'}
        </div>
        <form onSubmit={trocarCodigo}>
          <Input
            label="Novo código (mínimo 8 caracteres)"
            value={novoCodigo}
            onChange={(e) => setNovoCodigo(e.target.value)}
            required
            minLength={8}
            style={{ marginBottom: 'var(--space-md)' }}
          />
          {aviso && <Alert type="success" title="Sucesso" style={{ marginBottom: 'var(--space-md)' }}>{aviso}</Alert>}
          <Button variant="secondary" size="md" type="submit">Trocar código</Button>
        </form>
      </Card>

      <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-md)' }}>
        Aguardando aprovação ({pendentes.length})
      </h2>
      {pendentes.length === 0 && (
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-xl)' }}>Nenhum cadastro pendente.</p>
      )}
      {pendentes.map((c) => cartao(c, true))}

      <h2 style={{ fontSize: 'var(--text-lg)', margin: 'var(--space-xl) 0 var(--space-md)' }}>
        Aprovados ({aprovados.length})
      </h2>
      {aprovados.map((c) => cartao(c, false))}
    </main>
  )
}
