import { useEffect, useState } from 'react'
import '../styles/instalar.css'

type EventoInstalar = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const CHAVE = 'instalar-dispensado'

// O navegador avisa que o app pode ser instalado uma única vez, logo no começo.
// Guardamos o aviso aqui para qualquer tela poder usar depois.
let guardado: EventoInstalar | null = null
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  guardado = e as EventoInstalar
  window.dispatchEvent(new Event('instalar-pronto'))
})

function jaInstalado() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  )
}

function ehIphone() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}

export default function InstalarApp() {
  const [evento, setEvento] = useState<EventoInstalar | null>(guardado)
  const [instalado, setInstalado] = useState(jaInstalado())
  const [dispensado, setDispensado] = useState(() => {
    try {
      return localStorage.getItem(CHAVE) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    const aoPreparar = () => setEvento(guardado)
    const aoInstalar = () => setInstalado(true)
    window.addEventListener('instalar-pronto', aoPreparar)
    window.addEventListener('appinstalled', aoInstalar)
    return () => {
      window.removeEventListener('instalar-pronto', aoPreparar)
      window.removeEventListener('appinstalled', aoInstalar)
    }
  }, [])

  async function instalar() {
    if (!evento) return
    await evento.prompt()
    await evento.userChoice
    guardado = null
    setEvento(null)
  }

  function dispensar() {
    try {
      localStorage.setItem(CHAVE, '1')
    } catch {
      // sem armazenamento: o aviso volta na próxima visita
    }
    setDispensado(true)
  }

  if (instalado || dispensado) return null
  if (!evento && !ehIphone()) return null

  return (
    <div className="instalar" role="region" aria-label="Instalar o app">
      <div className="instalar-texto">
        <strong>Instale o app no seu celular</strong>
        {evento ? (
          <span>Abre em tela cheia, com o ícone da igreja.</span>
        ) : (
          <span>Toque em Compartilhar e depois em “Adicionar à Tela de Início”.</span>
        )}
      </div>
      <div className="instalar-acoes">
        {evento && (
          <button className="botao botao-principal" onClick={instalar}>Instalar app</button>
        )}
        <button className="botao" onClick={dispensar}>Agora não</button>
      </div>
    </div>
  )
}