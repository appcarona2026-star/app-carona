const ABREVIACOES: Record<string, string> = {
  jd: 'jardim',
  jdm: 'jardim',
  vl: 'vila',
  pq: 'parque',
  res: 'residencial',
}

/** "Jd. Paulista" e "jardim paulista" viram a mesma coisa: "jardim paulista" */
export function normalizarBairro(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => ABREVIACOES[t] ?? t)
    .join(' ')
}

/** Verdadeiro quando os dois nomes de bairro são o mesmo (ignora maiúsculas, acentos e abreviações). */
export function mesmoBairro(a: string, b: string) {
  const x = normalizarBairro(a)
  const y = normalizarBairro(b)
  if (!x || !y) return false
  if (x === y) return true
  const menor = Math.min(x.length, y.length)
  return menor >= 5 && (x.includes(y) || y.includes(x))
}