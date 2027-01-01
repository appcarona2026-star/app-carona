import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { distanciaKm } from './geo'

export type EstadoRastreio =
  | 'parado'
  | 'iniciando'
  | 'ok'
  | 'instavel'
  | 'sem-conexao'
  | 'sem-gps'
  | 'negado'

type Posicao = { lat: number; lng: number }

const INTERVALO_MS = 15000 // no mínimo 15 s entre envios com movimento
const BATIDA_MS = 60000 // mesmo parado, avisa que está vivo a cada 60 s
const MOVIMENTO_M = 25 // só envia por movimento se andou mais de 25 m

// O rastreamento vive FORA das telas: continua enquanto o app estiver aberto,
// mesmo que o motorista troque de aba. (Com a tela bloqueada o navegador pausa tudo.)
let estado: EstadoRastreio = 'parado'
let sessao: string | null = null
let ultimoEnvio: Date | null = null
let ultima: Posicao | null = null
let enviada: (Posicao & { em: number }) | null = null
let watchId: number | null = null
let timer: ReturnType<typeof setInterval> | null = null
let sentinela: { release: () => Promise<void> } | null = null
let ouvintesLigados = false
const ouvintes = new Set<() => void>()

function emitir() {
  ouvintes.forEach((f) => f())
}

function mudar(novo: EstadoRastreio) {
  estado = novo
  emitir()
}

/** Pede a posição uma vez. Rejeita com uma mensagem em português. */
export function posicaoAtual(): Promise<Posicao> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Este aparelho não oferece localização pelo navegador.'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => {
        if (e.code === 1) {
          reject(new Error('Permissão de localização negada. Ative a localização do navegador para este site e tente de novo.'))
        } else if (e.code === 3) {
          reject(new Error('A localização demorou demais. Vá para um lugar aberto e tente de novo.'))
        } else {
          reject(new Error('GPS indisponível. Confira se a localização do aparelho está ligada.'))
        }
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    )
  })
}

async function enviar(forcar: boolean) {
  if (!sessao || !ultima) return
  if (!navigator.onLine) {
    mudar('sem-conexao')
    return
  }
  const agora = Date.now()
  if (!forcar && enviada) {
    const passou = agora - enviada.em
    const moveu = distanciaKm([enviada.lat, enviada.lng], [ultima.lat, ultima.lng]) * 1000
    const porMovimento = passou >= INTERVALO_MS && moveu >= MOVIMENTO_M
    if (!porMovimento && passou < BATIDA_MS) return
  }
  const { error } = await supabase.rpc('atualizar_sessao_ao_vivo', {
    p_sessao: sessao,
    p_lat: ultima.lat,
    p_lng: ultima.lng,
  })
  if (error) {
    mudar('instavel')
    return
  }
  enviada = { ...ultima, em: Date.now() }
  ultimoEnvio = new Date()
  mudar('ok')
}

async function manterTelaAcesa() {
  try {
    const api = (navigator as unknown as {
      wakeLock?: { request: (tipo: 'screen') => Promise<{ release: () => Promise<void> }> }
    }).wakeLock
    if (api && !sentinela) sentinela = await api.request('screen')
  } catch {
    // não é essencial
  }
}

function aoVoltarParaOApp() {
  if (document.visibilityState !== 'visible' || !sessao) return
  sentinela = null // o navegador solta o bloqueio quando a página some
  manterTelaAcesa()
  navigator.geolocation.getCurrentPosition(
    (p) => {
      ultima = { lat: p.coords.latitude, lng: p.coords.longitude }
      enviar(true)
    },
    () => {},
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
  )
}

function aoVoltarInternet() {
  enviar(true)
}

function aoPerderInternet() {
  if (sessao) mudar('sem-conexao')
}

/** Começa a compartilhar a posição da sessão. Chame só depois de o motorista autorizar. */
export async function comecar(sessaoId: string, inicial?: Posicao) {
  parar(false)
  sessao = sessaoId
  ultima = inicial ?? null
  enviada = inicial ? { ...inicial, em: Date.now() } : null
  ultimoEnvio = inicial ? new Date() : null
  mudar(inicial ? 'ok' : 'iniciando')

  if (!navigator.geolocation) {
    mudar('sem-gps')
    return
  }
  watchId = navigator.geolocation.watchPosition(
    (p) => {
      ultima = { lat: p.coords.latitude, lng: p.coords.longitude }
      if (!enviada) enviar(true)
    },
    (e) => mudar(e.code === 1 ? 'negado' : 'sem-gps'),
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
  )
  timer = setInterval(() => enviar(false), 5000)
  manterTelaAcesa()

  if (!ouvintesLigados) {
    document.addEventListener('visibilitychange', aoVoltarParaOApp)
    window.addEventListener('online', aoVoltarInternet)
    window.addEventListener('offline', aoPerderInternet)
    ouvintesLigados = true
  }
}

/** Para de capturar e enviar a posição. */
export function parar(avisar = true) {
  if (watchId !== null) navigator.geolocation.clearWatch(watchId)
  if (timer) clearInterval(timer)
  watchId = null
  timer = null
  if (sentinela) sentinela.release().catch(() => {})
  sentinela = null
  if (ouvintesLigados) {
    document.removeEventListener('visibilitychange', aoVoltarParaOApp)
    window.removeEventListener('online', aoVoltarInternet)
    window.removeEventListener('offline', aoPerderInternet)
    ouvintesLigados = false
  }
  ultima = null
  enviada = null
  if (avisar) {
    sessao = null
    mudar('parado')
  }
}

export function useRastreamento() {
  const [, atualizar] = useState(0)
  useEffect(() => {
    const f = () => atualizar((n) => n + 1)
    ouvintes.add(f)
    return () => {
      ouvintes.delete(f)
    }
  }, [])
  return { estado, sessaoId: sessao, ultimoEnvio }
}
