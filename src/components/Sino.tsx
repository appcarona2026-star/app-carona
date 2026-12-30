import { useNavigate } from 'react-router-dom'
import { useNaoLidas } from '../lib/notificacoes'
import '../styles/sino.css'

export default function Sino({ compacto = false }: { compacto?: boolean }) {
  const navigate = useNavigate()
  const total = useNaoLidas()

  return (
    <button
      className={'sino' + (compacto ? ' sino-compacto' : '')}
      onClick={() => navigate('/notificacoes')}
      aria-label={total > 0 ? `Notificações: ${total} não lidas` : 'Notificações'}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
      {total > 0 && <span className="sino-ponto" aria-hidden="true">{total > 9 ? '9+' : total}</span>}
    </button>
  )
}
