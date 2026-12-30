import { useEffect, useState } from 'react'
import { supabase } from './supabase'

/** Quantidade de notificações não lidas. Atualiza na hora (tempo real) e a cada 30 segundos. */
export function useNaoLidas() {
  const [total, setTotal] = useState(0)

  useEffect(() => {
    let ativo = true
    let canal: ReturnType<typeof supabase.channel> | null = null

    async function contar() {
      const { count } = await supabase
        .from('notificacoes')
        .select('id', { count: 'exact', head: true })
        .eq('lida', false)
      if (ativo) setTotal(count ?? 0)
    }

    async function iniciar() {
      const { data: u } = await supabase.auth.getUser()
      if (!u.user || !ativo) return
      await contar()
      canal = supabase
        .channel(`notificacoes-${u.user.id}-${Math.random().toString(36).slice(2)}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'notificacoes', filter: `user_id=eq.${u.user.id}` },
          contar,
        )
        .subscribe()
    }

    iniciar()
    const timer = setInterval(contar, 30000)
    window.addEventListener('notificacoes-atualizadas', contar)
    return () => {
      ativo = false
      clearInterval(timer)
      window.removeEventListener('notificacoes-atualizadas', contar)
      if (canal) supabase.removeChannel(canal)
    }
  }, [])

  return total
}
