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
    <div className="versiculo-fundo" role="dialog" aria-modal="true" aria-label="Versículo do dia">
      <div className="versiculo-caixa">
        <p className="versiculo-texto">“{v.texto}”</p>
        <p className="versiculo-ref">{v.ref}</p>
        <button className="versiculo-botao" onClick={() => setIndice(null)}>Amém, vamos lá</button>
      </div>
    </div>
  )
}
