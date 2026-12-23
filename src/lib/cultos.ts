import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export type Culto = {
  id: string
  titulo: string
  data: string // AAAA-MM-DD
  horario: string // HH:MM:SS
  local: string
}

function hojeISO() {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

function dataLocal(data: string) {
  const [a, m, d] = data.split('-').map(Number)
  return new Date(a, m - 1, d)
}

export function diaSemana(data: string) {
  const s = dataLocal(data).toLocaleDateString('pt-BR', { weekday: 'long' })
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function formatarData(data: string) {
  return dataLocal(data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

/** Ex.: "Domingo, 28/12 às 18:30" */
export function descreverCulto(c: { data: string; horario: string }) {
  return `${diaSemana(c.data)}, ${formatarData(c.data)} às ${c.horario.slice(0, 5)}`
}

export function jaPassou(data: string) {
  return data < hojeISO()
}

export async function carregarProximosCultos(limite = 6): Promise<Culto[]> {
  const { data, error } = await supabase
    .from('cultos')
    .select('id, titulo, data, horario, local')
    .gte('data', hojeISO())
    .order('data')
    .order('horario')
    .limit(limite)
  if (error || !data) return []
  return data as Culto[]
}

export function useProximosCultos(limite = 6) {
  const [cultos, setCultos] = useState<Culto[]>([])
  useEffect(() => {
    carregarProximosCultos(limite).then(setCultos)
  }, [limite])
  return cultos
}