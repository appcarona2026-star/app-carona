import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Button from '../components/Button'
import Card from '../components/Card'
import Avatar from '../components/Avatar'
import Input from '../components/Input'
import Alert from '../components/Alert'

function reduzir(arquivo: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(arquivo)
    img.onload = () => {
      const lado = Math.min(img.width, img.height)
      const c = document.createElement('canvas')
      c.width = c.height = 256
      c.getContext('2d')!.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 256, 256)
      URL.revokeObjectURL(url)
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('falha'))), 'image/jpeg', 0.85)
    }
    img.onerror = () => reject(new Error('imagem inválida'))
    img.src = url
  })
}

export default function Perfil() {
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [bairro, setBairro] = useState('')
  const [email, setEmail] = useState('')
  const [foto, setFoto] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [enviandoFoto, setEnviandoFoto] = useState(false)

  useEffect(() => {
    async function carregar() {
      const { data: u } = await supabase.auth.getUser()
      if (!u.user) return
      setEmail(u.user.email ?? '')
      const { data } = await supabase.from('perfis').select('nome, telefone, bairro, foto_url').eq('id', u.user.id).single()
      if (data) {
        setNome(data.nome ?? '')
        setTelefone(data.telefone ?? '')
        setBairro(data.bairro ?? '')
        setFoto(data.foto_url ?? null)
      }
    }
    carregar()
  }, [])

  async function trocarFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return
    setErro('')
    setMsg('')
    setEnviandoFoto(true)

    try {
      const { data: u } = await supabase.auth.getUser()
      if (!u.user) throw new Error('Usuário não autenticado')

      const blob = await reduzir(arquivo)
      const caminho = `${u.user.id}/avatar.jpg`

      const { error } = await supabase.storage.from('fotos').upload(caminho, blob, { upsert: true, contentType: 'image/jpeg' })
      if (error) throw error

      const { data } = supabase.storage.from('fotos').getPublicUrl(caminho)
      const url = `${data.publicUrl}?v=${Date.now()}`

      const { error: erroPerfil } = await supabase.from('perfis').update({ foto_url: url }).eq('id', u.user.id)
      if (erroPerfil) throw erroPerfil

      setFoto(url)
      setMsg('Foto atualizada com sucesso')
      window.dispatchEvent(new Event('perfil-atualizado'))
      setTimeout(() => setMsg(''), 3000)
    } catch (err) {
      console.error(err)
      setErro('Não foi possível enviar a foto. Tente outra imagem.')
    } finally {
      setEnviandoFoto(false)
    }
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setMsg('')
    setCarregando(true)

    if (nome.trim().length < 3 || telefone.replace(/\D/g, '').length < 10) {
      setErro('Informe seu nome completo e o WhatsApp com DDD.')
      setCarregando(false)
      return
    }

    const { data: u } = await supabase.auth.getUser()
    if (!u.user) {
      setCarregando(false)
      return
    }

    const { error } = await supabase.from('perfis').update({ nome: nome.trim(), telefone, bairro: bairro.trim() }).eq('id', u.user.id)

    if (error) {
      setErro('Não foi possível salvar. Tente novamente.')
      console.error(error)
    } else {
      setMsg('Cadastro salvo com sucesso')
      setTimeout(() => setMsg(''), 3000)
    }
    setCarregando(false)
  }

  return (
    <main className="pagina">
      <section style={{ marginBottom: 'var(--space-xl)' }}>
        <h1>Meu Perfil</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-lg)' }}>
          Mantenha suas informações atualizadas
        </p>
      </section>

      {/* Foto de Perfil */}
      <Card variant="highlighted" style={{ textAlign: 'center', marginBottom: 'var(--space-xl)' }}>
        <div style={{ marginBottom: 'var(--space-lg)' }}>
          {foto ? (
            <Avatar src={foto} size="lg" verified />
          ) : (
            <Avatar initial={nome} size="lg" verified />
          )}
        </div>

        <label style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 'var(--space-md)',
          cursor: 'pointer',
          marginBottom: 'var(--space-md)',
        }}>
                    <input
            id="foto-perfil"
            type="file"
            accept="image/*"
            onChange={trocarFoto}
            disabled={enviandoFoto}
            style={{ display: 'none' }}
          />
                    <Button
            variant="primary"
            size="sm"
            isLoading={enviandoFoto}
            onClick={() => document.getElementById('foto-perfil')?.click()}
          >
            Trocar foto
          </Button>
        </label>

        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
          JPEG, PNG até 2MB
        </p>
      </Card>

      {/* Formulário */}
      <form onSubmit={salvar}>
        <Input
          label="E-mail"
          type="email"
          value={email}
          disabled
          style={{ marginBottom: 'var(--space-lg)' }}
        />

        <Input
          label="Nome completo"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="João da Silva"
          required
          style={{ marginBottom: 'var(--space-lg)' }}
        />

        <Input
          label="WhatsApp (com DDD)"
          type="tel"
          value={telefone}
          onChange={(e) => setTelefone(e.target.value)}
          placeholder="(11) 98765-4321"
          required
          style={{ marginBottom: 'var(--space-lg)' }}
        />

        <Input
          label="Bairro onde você mora"
          value={bairro}
          onChange={(e) => setBairro(e.target.value)}
          placeholder="Ex: Vila Mariana"
          style={{ marginBottom: 'var(--space-lg)' }}
        />

        {erro && (
          <Alert type="error" title="Erro" style={{ marginBottom: 'var(--space-lg)' }}>
            {erro}
          </Alert>
        )}

        {msg && (
          <Alert type="success" title="Sucesso" style={{ marginBottom: 'var(--space-lg)' }}>
            {msg}
          </Alert>
        )}

        <Button
          variant="primary"
          size="lg"
          fullWidth
          type="submit"
          isLoading={carregando}
        >
          {carregando ? 'Salvando...' : 'Salvar cadastro'}
        </Button>
      </form>

      {/* Informações Adicionais */}
      <Card style={{ marginTop: 'var(--space-xl)' }}>
        <h3 style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-md)' }}>Seus Dados</h3>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 'var(--space-md)',
          fontSize: 'var(--text-sm)',
          marginBottom: 'var(--space-md)',
        }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>Caronas oferecidas:</span>
          <span style={{ fontWeight: 'var(--font-weight-bold)' }}>0</span>
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 'var(--space-md)',
          fontSize: 'var(--text-sm)',
        }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>Caronas recebidas:</span>
          <span style={{ fontWeight: 'var(--font-weight-bold)' }}>0</span>
        </div>
      </Card>
    </main>
  )
}
