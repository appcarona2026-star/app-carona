import Button from './Button'
import { descreverCulto, type Culto } from '../lib/cultos'

type Props = {
  cultos: Culto[]
  valor: string // id do culto, ou '' para "outro horário"
  onMudar: (id: string) => void
  rotulo?: string
  semOutro?: boolean // esconde a opção "Outro horário"
}

/** Lista de cultos para a pessoa tocar no que vai. Some se não houver culto cadastrado. */
export default function SeletorCulto({ cultos, valor, onMudar, rotulo = 'Para qual culto?', semOutro = false }: Props) {
  if (cultos.length === 0) return null

  return (
    <div style={{ marginBottom: 'var(--space-md)' }}>
      <div style={{ marginBottom: 'var(--space-sm)', fontWeight: 'var(--font-weight-bold)' }}>{rotulo}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
        {cultos.map((c) => (
          <Button
            key={c.id}
            type="button"
            variant={valor === c.id ? 'primary' : 'secondary'}
            size="md"
            fullWidth
            onClick={() => onMudar(c.id)}
          >
            {c.titulo} · {descreverCulto(c)}
          </Button>
        ))}
        {!semOutro && (
          <Button
            type="button"
            variant={valor === '' ? 'primary' : 'secondary'}
            size="md"
            fullWidth
            onClick={() => onMudar('')}
          >
            Outro horário
          </Button>
        )}
      </div>
    </div>
  )
}
