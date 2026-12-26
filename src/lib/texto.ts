const MINUSCULAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e'])

/** "jose edicharles DE brito" -> "Jose Edicharles de Brito" */
export function capitalizarNome(nome: string) {
  return nome
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((p, i) => (i > 0 && MINUSCULAS.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
    .join(' ')
}
