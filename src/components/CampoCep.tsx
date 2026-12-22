import { useState } from 'react'
import Input from './Input'
import { consultarCep, mascaraCep, type EnderecoCep } from '../lib/endereco'

type Props = {
  valor: string
  onMudar: (cep: string) => void
  onEndereco: (e: EnderecoCep) => void
}

/** Campo de CEP: quando a pessoa completa os 8 números, rua, bairro e cidade são preenchidos. */
export default function CampoCep({ valor, onMudar, onEndereco }: Props) {
  const [aviso, setAviso] = useState('')

  async function mudar(e: React.ChangeEvent<HTMLInputElement>) {
    const cep = mascaraCep(e.target.value)
    onMudar(cep)
    setAviso('')
    const numeros = cep.replace(/\D/g, '')
    if (numeros.length !== 8) return
    setAviso('Buscando endereço...')
    try {
      const achou = await consultarCep(numeros)
      if (!achou) {
        setAviso('CEP não encontrado. Preencha o endereço à mão.')
        return
      }
      onEndereco(achou)
      setAviso('Endereço preenchido. Digite o número.')
    } catch {
      setAviso('Não foi possível consultar o CEP agora. Preencha o endereço à mão.')
    }
  }

  return (
    <div style={{ marginBottom: 'var(--space-md)' }}>
      <Input label="CEP" value={valor} onChange={mudar} placeholder="00000-000" />
      {aviso && (
        <small role="status" style={{ color: 'var(--color-text-secondary)' }}>
          {aviso}
        </small>
      )}
    </div>
  )
}