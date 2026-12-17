import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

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
    try {
      const { data: u } = await supabase.auth.getUser()
      if (!u.user) return
      const blob = await reduzir(arquivo)
      const caminho = `${u.user.id}/avatar.jpg`
      const { error } = await supabase.storage.from('fotos').upload(caminho, blob, { upsert: true, contentType: 'image/jpeg' })
      if (error) throw error
      const { data } = supabase.storage.from('fotos').getPublicUrl(caminho)
      const url = `${data.publicUrl}?v=${Date.now()}`
      const { error: erroPerfil } = await supabase.from('perfis').update({ foto_url: url }).eq('id', u.user.id)
      if (erroPerfil) throw erroPerfil
      setFoto(url)
      setMsg('Foto atualizada.')
      window.dispatchEvent(new Event('perfil-atualizado'))
    } catch {
      setErro('Não foi possível enviar a foto. Tente outra imagem.')
    }
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setMsg('')
    if (nome.trim().length < 3 || telefone.replace(/\D/g, '').length < 10) {
      setErro('Informe seu nome e o WhatsApp com DDD.')
      return
    }
    const { data: u } = await supabase.auth.getUser()
    if (!u.user) return
    const { error } = await supabase.from('perfis').update({ nome: nome.trim(), telefone, bairro: bairro.trim() }).eq('id', u.user.id)
    if (error) setErro('Não foi possível salvar: ' + error.message)
    else setMsg('Cadastro salvo.')
  }

  return (
    <main className="pagina">
      <h1>Meu perfil</h1>

      <div className="perfil-bloco">
        {foto ? (
          <img className="perfil-foto" src={foto} alt="Sua foto" />
        ) : (
          <div className="perfil-foto perfil-inicial">{nome.slice(0, 1).toUpperCase()}</div>
        )}
        <label className="perfil-trocar">Trocar foto
          <input type="file" accept="image/*" onChange={trocarFoto} />
        </label>
      </div>

      <form onSubmit={salvar}>
        <label>E-mail
          <input className="campo" value={email} disabled />
        </label>
        <label>Nome completo
          <input className="campo" value={nome} onChange={(e) => setNome(e.target.value)} required />
        </label>
        <label>WhatsApp (com DDD)
          <input className="campo" type="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} required />
        </label>
        <label>Bairro onde você mora
          <input className="campo" value={bairro} onChange={(e) => setBairro(e.target.value)} />
        </label>
        {erro && <p role="alert" className="erro">{erro}</p>}
        {msg && <p role="status" className="ok">{msg}</p>}
        <button className="botao botao-principal">Salvar cadastro</button>
      </form>
    </main>
  )
}
