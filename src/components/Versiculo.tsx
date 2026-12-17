import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { VERSICULOS } from '../data/versiculos'

let escolha: Promise<number | null> | null = null

async function escolher(): Promise<number | null> {
  const { data: u } = await supabase.auth.getUser()
  if (!u.user) return null
  const { data } = await supabase.from('versiculos_vistos').select('indice').eq('user_id', u.user.id)
  let vistos = (data ?? []).map((l) => l.indice as number)
  if (vistos.length >= VERSICULOS.length) {
    await supabase.from('versiculos_vistos').delete().eq('user_id', u.user.id)
    vistos = []
  }
  const livres = VERSICULOS.map((_, i) => i).filter((i) => !vistos.includes(i))
  const i = livres[Math.floor(Math.random() * livres.length)]
  await supabase.from('versiculos_vistos').insert({ user_id: u.user.id, indice: i })
  return i
}

export default function Versiculo() {
  const [indice, setIndice] = useState<number | null>(null)

  useEffect(() => {
    let cancelado = false
    escolha ??= escolher()
    escolha.then((i) => {
      if (!cancelado) setIndice(i)
    })
    return () => {
      cancelado = true
    }
  }, [])

  if (indice === null) return null
  const v = VERSICULOS[indice]

  return (
    <div role="dialog" aria-modal="true" aria-label="Versículo do dia"
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, zIndex: 20 }}>
      <div style={{ background: '#fff', borderRadius: 18, padding: 24, maxWidth: 420, width: '100%', textAlign: 'center' }}>
        <p style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.5, margin: '0 0 10px' }}>“{v.texto}”</p>
        <p style={{ color: '#6b6558', margin: '0 0 18px' }}>{v.ref}</p>
        <button onClick={() => setIndice(null)}
          style={{ padding: '12px 18px', fontSize: 16, borderRadius: 10, border: 0, background: '#8a6414', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
          Amém, vamos lá
        </button>
      </div>
    </div>
  )
}