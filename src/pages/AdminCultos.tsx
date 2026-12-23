import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { descreverCulto, jaPassou, type Culto } from '../lib/cultos'
import Button from '../components/Button'
import Card from '../components/Card'
import Input from '../components/Input'
import Alert from '../components/Alert'
import Chip from '../components/Chip'

const VAZIO = { titulo: 'Culto', data: '', horario: '18:30', local: '' }

export default function AdminCultos() {
  const navigate = useNavigate()
  const [lista, setLista] = useState<Culto[]>([])
  const [form, setForm] = useState(VAZIO)
  const [editando, setEditando] = useState<Culto | null>(null)
  const [erro, setErro] = useState('')
  const [msg, setMsg] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function carregar() {
    const { data } = await supabase
      .from('cultos')
      .select('id, titulo, data, horario, local')
      .order('data', { ascending: false })
      .order('horario', { ascending: false })
    setLista((data ?? []) as Culto[])
  }

  useEffect(() => {
    carregar()
  }, [])

  function campo(nome: keyof typeof VAZIO) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [nome]: e.target.value })
  }

  function editar(c: Culto) {
    setEditando(c)
    setErro('')
    setMsg('')
    setForm({ titulo: c.titulo, data: c.data, horario: c.horario.slice(0, 5), local: c.local })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function limpar() {
    setEditando(null)
    setForm(VAZIO)
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setMsg('')
    if (form.titulo.trim().length < 2 || form.local.trim().length < 3 || !form.data || !form.horario) {
      setErro('Preencha o nome, a data, o horário e o local do culto.')
      return
    }
    setSalvando(true)
    const dados = {
      titulo: form.titulo.trim(),
      data: form.data,
      horario: form.horario,
      local: form.local.trim(),
    }
    const resposta = editando
      ? await supabase.from('cultos').update(dados).eq('id', editando.id)
      : await supabase.from('cultos').insert(dados)
    setSalvando(false)
    if (resposta.error) {
      setErro('Não foi possível salvar o culto. Tente novamente.')
      console.error(resposta.error)
      return
    }
    const foiEdicao = editando !== null
    limpar()
    setMsg(foiEdicao ? 'Culto atualizado.' : 'Culto cadastrado.')
    carregar()
  }

  async function apagar(c: Culto) {
    if (!window.confirm(`Apagar "${c.titulo}" de ${descreverCulto(c)}? As caronas e pedidos desse culto continuam, sem culto.`)) return
    setErro('')
    setMsg('')
    const { error } = await supabase.from('cultos').delete().eq('id', c.id)
    if (error) {
      setErro('Não foi possível apagar o culto.')
      console.error(error)
      return
    }
    setMsg('Culto apagado.')
    carregar()
  }

  const proximos = lista
    .filter((c) => !jaPassou(c.data))
    .sort((a, b) => (a.data + a.horario).localeCompare(b.data + b.horario))
  const passados = lista.filter((c) => jaPassou(c.data))

  function cartao(c: Culto, passado: boolean) {
    return (
      <Card key={c.id} variant="default" style={{ marginBottom: 'var(--space-md)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-md)', alignItems: 'flex-start', marginBottom: 'var(--space-sm)' }}>
          <div style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-weight-bold)' }}>{c.titulo}</div>
          {passado && <Chip label="Já aconteceu" />}
        </div>
        <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-xs)' }}>
          📅 {descreverCulto(c)}
        </div>
        <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-md)' }}>
          📍 {c.local}
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
          {!passado && <Button variant="tertiary" size="sm" onClick={() => editar(c)}>Editar</Button>}
          <Button variant="tertiary" size="sm" onClick={() => apagar(c)}>Apagar</Button>
        </div>
      </Card>
    )
  }

  return (
    <main className="pagina">
      <Button variant="tertiary" size="sm" onClick={() => navigate('/aprovacoes')} style={{ marginBottom: 'var(--space-lg)' }}>
        ← Voltar
      </Button>

      <section style={{ marginBottom: 'var(--space-lg)' }}>
        <h1>Cultos</h1>
        <p style={{ color: 'var(--color-text-secondary)' }}>
          O próximo culto aparece na tela inicial, e os membros escolhem o culto ao oferecer ou pedir carona.
        </p>
      </section>

      <Card variant="highlighted" style={{ marginBottom: 'var(--space-xl)' }}>
        <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-md)' }}>
          {editando ? 'Editar culto' : 'Novo culto'}
        </h2>
        <form onSubmit={salvar}>
          <Input label="Nome do culto" value={form.titulo} onChange={campo('titulo')} placeholder="Ex: Culto de domingo" required style={{ marginBottom: 'var(--space-md)' }} />
          <Input label="Data" type="date" value={form.data} onChange={campo('data')} required style={{ marginBottom: 'var(--space-md)' }} />
          <Input label="Horário" type="time" value={form.horario} onChange={campo('horario')} required style={{ marginBottom: 'var(--space-md)' }} />
          <Input label="Local" value={form.local} onChange={campo('local')} placeholder="Ex: Templo central, Rua Exemplo, 100" required style={{ marginBottom: 'var(--space-md)' }} />

          {erro && <Alert type="error" title="Erro" style={{ marginBottom: 'var(--space-md)' }}>{erro}</Alert>}
          {msg && <Alert type="success" title="Sucesso" style={{ marginBottom: 'var(--space-md)' }}>{msg}</Alert>}

          <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
            <Button variant="primary" size="md" type="submit" isLoading={salvando}>
              {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Cadastrar culto'}
            </Button>
            {editando && <Button variant="tertiary" size="md" type="button" onClick={limpar}>Cancelar</Button>}
          </div>
        </form>
      </Card>

      <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-md)' }}>Próximos cultos ({proximos.length})</h2>
      {proximos.length === 0 && (
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-xl)' }}>Nenhum culto cadastrado.</p>
      )}
      {proximos.map((c) => cartao(c, false))}

      {passados.length > 0 && (
        <>
          <h2 style={{ fontSize: 'var(--text-lg)', margin: 'var(--space-xl) 0 var(--space-md)' }}>Cultos passados ({passados.length})</h2>
          {passados.map((c) => cartao(c, true))}
        </>
      )}
    </main>
  )
}