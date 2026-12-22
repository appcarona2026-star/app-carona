// Funções para trabalhar com endereços: CEP (ViaCEP) e localização no mapa (Nominatim).

export type EnderecoCep = { rua: string; bairro: string; cidade: string; uf: string }

export function mascaraCep(valor: string) {
  const d = valor.replace(/\D/g, '').slice(0, 8)
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d
}

export function juntar(...partes: string[]) {
  return partes.map((p) => p.trim()).filter(Boolean).join(', ')
}

const esperar = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Consulta o CEP (só números). Devolve null se não existir. Lança erro se a consulta falhar. */
export async function consultarCep(cep: string): Promise<EnderecoCep | null> {
  const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
  const d = await r.json()
  if (d.erro) return null
  return {
    rua: d.logradouro ?? '',
    bairro: d.bairro ?? '',
    cidade: d.localidade ?? '',
    uf: d.uf ?? '',
  }
}

async function nominatim(consulta: string): Promise<{ lat: number; lng: number } | null> {
  const r = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(consulta)}`,
  )
  const d = await r.json()
  return d.length ? { lat: parseFloat(d[0].lat), lng: parseFloat(d[0].lon) } : null
}

export type PartesEndereco = { rua: string; numero: string; bairro: string; cidade: string; uf: string }

/** Procura o endereço no mapa. `exato` é falso quando só achou a rua, sem o número. */
export async function localizarEndereco(p: PartesEndereco): Promise<{ lat: number; lng: number; exato: boolean } | null> {
  const lugar = juntar(p.cidade, p.uf)
  const tentativas = [
    { q: juntar(p.rua, p.numero, p.bairro, lugar), exato: true },
    { q: juntar(p.rua, p.bairro, lugar), exato: false },
    { q: juntar(p.rua, lugar), exato: false },
  ]
  for (let i = 0; i < tentativas.length; i++) {
    if (i > 0) await esperar(1100) // o serviço gratuito pede no máximo 1 consulta por segundo
    const achou = await nominatim(tentativas[i].q)
    if (achou) return { ...achou, exato: tentativas[i].exato }
  }
  return null
}