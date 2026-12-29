import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { localizarEndereco, mascaraCep } from '../lib/endereco'
import Button from '../components/Button'
import Card from '../components/Card'
import Avatar from '../components/Avatar'
import Input from '../components/Input'
import Alert from '../components/Alert'
import CampoCep from '../components/CampoCep'

function capitalizar(texto: string) {
  const pequenas = new Set(['de', 'da', 'do', 'das', 'dos', 'e'])
  return texto
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((p, i) => (i > 0 && pequenas.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
    .join(' ')
}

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
  const navigate = useNavigate()
  const [admin, setAdmin] = useState(false)
  const [secao, setSecao] = useState<'dados' | 'endereco' | null>(null)
  const [ofertas, setOfertas] = useState(0)
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [bairro, setBairro] = useState('')
  const [email, setEmail] = useState('')
  const [foto, setFoto] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [enviandoFoto, setEnviandoFoto] = useState(false)

  // Endereço privado (só a própria pessoa vê)
  const [cep, setCep] = useState('')
  const [rua, setRua] = useState('')
  const [numero, setNumero] = useState('')
  const [cidade, setCidade] = useState('Ribeirão Preto')
  const [uf, setUf] = useState('SP')
  const [salvandoEnd, setSalvandoEnd] = useState(false)
  const [msgEnd, setMsgEnd] = useState('')
  const [erroEnd, setErroEnd] = useState('')

  useEffect(() => {
    async function carregar() {
      const { data: u } = await supabase.auth.getUser()
      if (!u.user) return
      setEmail(u.user.email ?? '')
      const { data } = await supabase.from('perfis').select('nome, telefone, bairro, foto_url, admin').eq('id', u.user.id).single()
      if (data) {
        setNome(data.nome ?? '')
        setTelefone(data.telefone ?? '')
        setBairro(data.bairro ?? '')
        setFoto(data.foto_url ?? null)
        setAdmin(Boolean(data.admin))
      }
      const { count } = await supabase
        .from('caronas')
        .select('id', { count: 'exact', head: true })
        .eq('motorista_id', u.user.id)
      setOfertas(count ?? 0)
      const { data: end } = await supabase
        .from('enderecos_usuarios')
        .select('cep, rua, numero, bairro, cidade, uf')
        .maybeSingle()
      if (end) {
        setCep(end.cep ? mascaraCep(end.cep) : '')
        setRua(end.rua ?? '')
        setNumero(end.numero ?? '')
        setCidade(end.cidade ?? 'Ribeirão Preto')
        setUf(end.uf ?? 'SP')
        if (end.bairro) setBairro((atual) => atual || end.bairro)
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

  async function salvarEndereco(e: React.FormEvent) {
    e.preventDefault()
    setErroEnd('')
    setMsgEnd('')
    if (rua.trim().length < 3 || bairro.trim().length < 2) {
      setErroEnd('Digite o CEP, ou preencha a rua e o bairro.')
      return
    }
    setSalvandoEnd(true)
    try {
      const { data: u } = await supabase.auth.getUser()
      if (!u.user) throw new Error('Usuário não autenticado')

      let lat: number | null = null
      let lng: number | null = null
      try {
        const achou = await localizarEndereco({ rua, numero, bairro, cidade, uf })
        if (achou) {
          lat = achou.lat
          lng = achou.lng
        }
      } catch {
        // sem localização no mapa: o endereço é salvo mesmo assim
      }

      const { error } = await supabase.from('enderecos_usuarios').upsert({
        user_id: u.user.id,
        cep: cep.replace(/\D/g, '') || null,
        rua: rua.trim(),
        numero: numero.trim(),
        bairro: bairro.trim(),
        cidade: cidade.trim(),
        uf: uf.trim(),
        latitude: lat,
        longitude: lng,
        atualizado_em: new Date().toISOString(),
      })
      if (error) throw error

      await supabase.from('perfis').update({ bairro: bairro.trim() }).eq('id', u.user.id)

      setMsgEnd(
        lat !== null
          ? 'Endereço salvo. Agora a aba Células pode usar "Meu endereço salvo".'
          : 'Endereço salvo, mas não consegui localizá-lo no mapa. Na aba Células, use o CEP para buscar.',
      )
    } catch (err) {
      console.error(err)
      setErroEnd('Não foi possível salvar o endereço. Tente novamente.')
    } finally {
      setSalvandoEnd(false)
    }
  }

  async function apagarEndereco() {
    if (!window.confirm('Apagar o seu endereço salvo?')) return
    setErroEnd('')
    setMsgEnd('')
    const { data: u } = await supabase.auth.getUser()
    if (!u.user) return
    const { error } = await supabase.from('enderecos_usuarios').delete().eq('user_id', u.user.id)
    if (error) {
      setErroEnd('Não foi possível apagar agora. Tente novamente.')
      return
    }
    setCep('')
    setRua('')
    setNumero('')
    setMsgEnd('Endereço apagado.')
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

        <div style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-weight-bold)', marginBottom: 'var(--space-xs)' }}>
          {nome ? capitalizar(nome) : 'Seu perfil'}
        </div>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-md)' }}>
          {email}
        </p>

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

      {/* Menu do perfil */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)' }}>
        <Button
          variant={secao === 'dados' ? 'primary' : 'secondary'}
          size="md"
          fullWidth
          onClick={() => setSecao(secao === 'dados' ? null : 'dados')}
        >
          {secao === 'dados' ? '✕ Fechar meus dados' : 'Meus dados'}
        </Button>
        <Button
          variant={secao === 'endereco' ? 'primary' : 'secondary'}
          size="md"
          fullWidth
          onClick={() => setSecao(secao === 'endereco' ? null : 'endereco')}
        >
          {secao === 'endereco' ? '✕ Fechar meu endereço' : 'Meu endereço'}
        </Button>
        {admin && (
          <Button variant="secondary" size="md" fullWidth onClick={() => navigate('/aprovacoes')}>
            Painel do responsável
          </Button>
        )}
      </div>

      {/* Formulário */}
      {secao === 'dados' && (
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
      )}

      {/* Meu endereço (privado) */}
      {secao === 'endereco' && (
      <Card>
        <h3 style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-sm)' }}>Meu endereço</h3>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-md)' }}>
          Usado só para sugerir a célula mais próxima da sua casa. Só você vê este endereço: ele não aparece para os outros membros.
        </p>

        <form onSubmit={salvarEndereco}>
          <CampoCep
            valor={cep}
            onMudar={setCep}
            onEndereco={(e) => {
              setRua(e.rua)
              setBairro(e.bairro)
              setCidade(e.cidade)
              setUf(e.uf)
            }}
          />

          <Input
            label="Rua"
            value={rua}
            onChange={(e) => setRua(e.target.value)}
            style={{ marginBottom: 'var(--space-md)' }}
          />

          <Input
            label="Número"
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
            style={{ marginBottom: 'var(--space-md)' }}
          />

          {erroEnd && (
            <Alert type="error" title="Erro" style={{ marginBottom: 'var(--space-md)' }}>
              {erroEnd}
            </Alert>
          )}

          {msgEnd && (
            <Alert type="success" title="Sucesso" style={{ marginBottom: 'var(--space-md)' }}>
              {msgEnd}
            </Alert>
          )}

          <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
            <Button variant="primary" size="md" type="submit" isLoading={salvandoEnd}>
              {salvandoEnd ? 'Salvando...' : 'Salvar endereço'}
            </Button>
            <Button variant="tertiary" size="md" type="button" onClick={apagarEndereco}>
              Apagar meu endereço
            </Button>
          </div>
        </form>
      </Card>
      )}

      {/* Suas caronas */}
      <Card style={{ marginTop: 'var(--space-xl)' }}>
        <h3 style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-md)' }}>Suas caronas</h3>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 'var(--space-md)',
          fontSize: 'var(--text-sm)',
        }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>Caronas oferecidas:</span>
          <span style={{ fontWeight: 'var(--font-weight-bold)' }}>{ofertas}</span>
        </div>
      </Card>

      <Button
        variant="tertiary"
        size="md"
        fullWidth
        onClick={() => supabase.auth.signOut()}
        style={{ marginTop: 'var(--space-xl)' }}
      >
        Sair da conta
      </Button>
    </main>
  )
}
