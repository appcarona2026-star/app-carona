import { useNavigate } from 'react-router-dom'
import { useRastreamento, type EstadoRastreio } from '../lib/rastreamento'

const ROTULO: Record<EstadoRastreio, string> = {
  parado: '',
  iniciando: 'obtendo localização...',
  ok: 'localização atualizada',
  instavel: 'conexão instável',
  'sem-conexao': 'sem conexão',
  'sem-gps': 'GPS indisponível',
  negado: 'permissão de localização negada',
}

/** Faixa que lembra o motorista de que a localização aproximada está sendo compartilhada. */
export default function FaixaAoVivo() {
  const navigate = useNavigate()
  const { sessaoId, estado } = useRastreamento()
  if (!sessaoId || estado === 'parado') return null

  return (
    <div
      role="status"
      onClick={() => navigate('/ao-vivo')}
      style={{
        margin: '8px 12px',
        padding: '10px 14px',
        borderRadius: 12,
        border: '1px solid var(--color-gold-primary, #d4af37)',
        background: '#1a1608',
        color: '#f5f1e6',
        fontSize: 'var(--text-sm)',
        cursor: 'pointer',
      }}
    >
      <strong>Você está disponível ao vivo</strong> · {ROTULO[estado]} · toque para abrir
    </div>
  )
}
