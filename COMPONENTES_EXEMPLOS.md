# Exemplos de Uso - Componentes

## 🧩 Biblioteca de Componentes Reutilizáveis

Todos os componentes estão em `src/components/` e podem ser importados via:

```tsx
import { Button, Card, Avatar, Input, Alert, Chip } from '../components'
// ou individual
import Button from '../components/Button'
```

---

## Button

### Componente Versátil com 5 Variantes

**Props:**
- `variant`: 'primary' | 'secondary' | 'tertiary' | 'whatsapp' | 'danger'
- `size`: 'sm' | 'md' | 'lg'
- `fullWidth`: boolean
- `isLoading`: boolean
- Todas props HTMLButtonElement

### Exemplos

```tsx
// Primário (gradiente dourado)
<Button variant="primary" onClick={() => handleSubmit()}>
  Enviar
</Button>

// Secundário (contorno dourado)
<Button variant="secondary" size="sm">
  Cancelar
</Button>

// Terciário (ghost)
<Button variant="tertiary">
  Link como botão
</Button>

// WhatsApp
<Button variant="whatsapp" fullWidth>
  💬 Chamar no WhatsApp
</Button>

// Perigo
<Button variant="danger">
  Deletar conta
</Button>

// Estados
<Button isLoading>Salvando...</Button>
<Button disabled>Desabilitado</Button>

// Tamanhos
<Button size="sm">Pequeno</Button>
<Button size="md">Normal</Button>
<Button size="lg">Grande</Button>

// Full width
<Button fullWidth>Ocupa 100% da largura</Button>
```

**CSS Classes:**
- `.botao` - Base
- `.botao-principal` - Gradiente dourado
- `.botao-secundario` - Contorno
- `.botao-terciario` - Ghost
- `.botao-whatsapp` - Verde WhatsApp
- `.botao-sm` / `.botao-lg` - Tamanhos
- `.botao-bloco` - Full width
- `.botao-carregando` - Loading spinner

---

## Card

### Contêiner com 3 Variantes

**Props:**
- `variant`: 'default' | 'elevated' | 'highlighted'
- Todas props HTMLDivElement

### Exemplos

```tsx
// Padrão (borda sutil dourada)
<Card>
  Conteúdo normal
</Card>

// Elevado (sombra maior)
<Card variant="elevated">
  <h2>Destaque importante</h2>
</Card>

// Destacado (fundo com gradiente dourado)
<Card variant="highlighted">
  <p>Próximo culto</p>
  <Button>Ver mais</Button>
</Card>

// Aninhamento
<Card variant="highlighted">
  <div>
    <h1>Oferecer Carona</h1>
    <Card>
      <input />
    </Card>
  </div>
</Card>
```

**CSS Classes:**
- `.cartao` - Base
- `.cartao-elevado` - Sombra
- `.cartao-destacado` - Gradiente + glow

---

## Avatar

### Foto de Perfil com Variantes

**Props:**
- `src`: string (URL)
- `initial`: string (primeira letra)
- `size`: 'sm' | 'md' | 'lg'
- `verified`: boolean (badge verificado)
- `alt`: string
- `className`: string

### Exemplos

```tsx
// Com foto
<Avatar src="/path/to/photo.jpg" size="md" />

// Com inicial (fallback)
<Avatar initial="João" size="lg" />

// Verificado (badge verde)
<Avatar src="/photo.jpg" verified />

// Diferentes tamanhos
<Avatar initial="J" size="sm" />    {/* 32px */}
<Avatar initial="J" size="md" />    {/* 48px */}
<Avatar initial="J" size="lg" />    {/* 64px */}

// No header
<img src={photo} alt="avatar" />

// Em lista de pessoas
{pessoas.map(p => (
  <Avatar
    key={p.id}
    src={p.foto_url}
    initial={p.nome}
    verified={p.verificado}
  />
))}
```

**CSS Classes:**
- `.avatar` - Base
- `.avatar-sm/md/lg` - Tamanhos
- `.avatar-inicial` - Cor dourada
- `.avatar-verificado` - Com badge

---

## Input

### Campo de Entrada Premium

**Props:**
- `label`: string
- `error`: string (mensagem de erro)
- `helperText`: string (dica)
- `isFloating`: boolean (label flutuante)
- Todas props HTMLInputElement

### Exemplos

```tsx
// Básico
<Input label="E-mail" type="email" required />

// Com erro
<Input 
  label="Senha"
  type="password"
  error="Mínimo 8 caracteres"
/>

// Com dica
<Input
  label="Telefone"
  type="tel"
  helperText="(11) 98765-4321"
/>

// Label flutuante
<Input
  label="Endereço"
  isFloating
  placeholder="Digite seu endereço"
/>

// Desabilitado
<Input label="ID" disabled value="12345" />

// No formulário
<form>
  <Input
    label="Nome"
    value={nome}
    onChange={(e) => setNome(e.target.value)}
    required
  />
  <Input
    label="Bairro"
    value={bairro}
    onChange={(e) => setBairro(e.target.value)}
  />
</form>
```

**CSS Classes:**
- `.campo` - Base (texto branco em fundo escuro)
- `.campo-label-floante` - Container com label flutuante
- `.campo-erro` - Com erro
- `:focus` - Com glow dourado

---

## Alert

### Mensagens de Estado

**Props:**
- `type`: 'info' | 'success' | 'warning' | 'error'
- `title`: string (opcional)
- `closeable`: boolean
- `onClose`: () => void
- `children`: ReactNode

### Exemplos

```tsx
// Info
<Alert type="info">
  Carregando próximas caronas...
</Alert>

// Sucesso
<Alert type="success" title="Sucesso!">
  Carona solicitada com sucesso
</Alert>

// Aviso
<Alert type="warning" title="Aviso">
  Você não tem caronas oferecidas
</Alert>

// Erro
<Alert type="error" title="Erro ao salvar">
  Tente novamente em alguns segundos
</Alert>

// Fechável
<Alert
  type="success"
  closeable
  onClose={() => setMsg('')}
  title="Feito!"
>
  Perfil atualizado
</Alert>

// No formulário
{erro && (
  <Alert type="error" title="Erro ao publicar">
    {erro}
  </Alert>
)}

{sucesso && (
  <Alert type="success" title="Sucesso!">
    Carona publicada
  </Alert>
)}
```

**CSS Classes:**
- `.alerta` - Base
- `.alerta-info` - Azul
- `.alerta-sucesso` - Verde
- `.alerta-aviso` - Amarelo
- `.alerta-erro` - Vermelho

---

## Chip

### Tags e Filtros

**Props:**
- `label`: string
- `removable`: boolean
- `active`: boolean
- `onRemove`: () => void
- Todas props HTMLDivElement

### Exemplos

```tsx
// Simples
<Chip label="Próximo" />

// Ativo
<Chip label="Selecionado" active />

// Removível
<Chip label="Filtro" removable onRemove={() => removeFilter()} />

// Em grupo
<div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
  <Chip label="1 vaga" />
  <Chip label="2 vagas" active />
  <Chip label="3+ vagas" />
</div>

// Filtros removíveis
{filtros.map(f => (
  <Chip
    key={f}
    label={f}
    removable
    active={selectedFilters.includes(f)}
    onRemove={() => removeFilter(f)}
  />
))}

// Status
<Chip label="✓ Confirmado" active />
<Chip label="⏳ Aguardando" />
```

**CSS Classes:**
- `.chip` - Base
- `.chip-ativo` - Gradiente e glow
- `.chip-removivel` - Com botão X

---

## Combinações Comuns

### Card com Título e Botão

```tsx
<Card>
  <h2 style={{ marginBottom: 'var(--space-md)' }}>
    Próximo Culto
  </h2>
  <p style={{ color: 'var(--color-text-secondary)' }}>
    Domingo às 09:00
  </p>
  <Button
    variant="primary"
    fullWidth
    style={{ marginTop: 'var(--space-lg)' }}
  >
    Ver caronas
  </Button>
</Card>
```

### Avatar + Nome + Ação

```tsx
<div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
  <Avatar initial={nome} size="md" />
  <div style={{ flex: 1 }}>
    <strong>{nome}</strong>
    <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
      {bairro}
    </p>
  </div>
  <Button variant="whatsapp" size="sm">
    💬
  </Button>
</div>
```

### Formulário com Validação

```tsx
<Card>
  <form onSubmit={handleSubmit}>
    <Input
      label="Nome"
      value={nome}
      onChange={(e) => setNome(e.target.value)}
      error={erros.nome}
      required
      style={{ marginBottom: 'var(--space-lg)' }}
    />
    
    <Input
      label="E-mail"
      type="email"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      error={erros.email}
      required
      style={{ marginBottom: 'var(--space-lg)' }}
    />

    {msgErro && (
      <Alert type="error" style={{ marginBottom: 'var(--space-lg)' }}>
        {msgErro}
      </Alert>
    )}

    <Button
      variant="primary"
      fullWidth
      type="submit"
      isLoading={carregando}
    >
      Enviar
    </Button>
  </form>
</Card>
```

### Lista com Status

```tsx
<div className="lista">
  {caronas.map(carona => (
    <Card key={carona.id}>
      <div style={{ marginBottom: 'var(--space-md)' }}>
        <Avatar initial={carona.motorista_nome} size="md" />
        <strong>{carona.motorista_nome}</strong>
      </div>
      
      <div style={{ marginBottom: 'var(--space-md)' }}>
        <Chip label={`${carona.vagas} vagas`} />
      </div>

      <div style={{ marginBottom: 'var(--space-md)' }}>
        <p>{carona.bairro} às {carona.horario}</p>
      </div>

      <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
        <Button variant="secondary" size="sm">
          Ver endereço
        </Button>
        <Button variant="whatsapp" size="sm">
          Chamar
        </Button>
      </div>
    </Card>
  ))}
</div>
```

### Estado Vazio

```tsx
<Card variant="highlighted" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
  <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>
    🚗
  </div>
  <h3 style={{ marginBottom: 'var(--space-md)' }}>
    Nenhuma carona disponível
  </h3>
  <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-lg)' }}>
    Seja o primeiro a oferecer uma carona para a comunidade
  </p>
  <Button variant="primary" fullWidth>
    Oferecer carona
  </Button>
</Card>
```

---

## 🎨 Tokens Úteis em Componentes

```tsx
// Espaçamento
style={{ gap: 'var(--space-md)' }}
style={{ padding: 'var(--space-lg)' }}
style={{ marginBottom: 'var(--space-xl)' }}

// Cores
style={{ color: 'var(--color-text-secondary)' }}
style={{ background: 'var(--color-surface)' }}

// Tipografia
style={{ fontSize: 'var(--text-sm)' }}
style={{ fontWeight: 'var(--font-weight-bold)' }}

// Dimensões
style={{ borderRadius: 'var(--radius-lg)' }}
style={{ transition: 'all var(--transition-base)' }}
```

---

## ✅ Checklist para Novo Componente

- [ ] Propsbaseadas em função do componente
- [ ] Usar classes CSS em vez de inline quando possível
- [ ] Aceitar className para extensão
- [ ] Suporte a acessibilidade (role, aria-*)
- [ ] Responsive mobile-first
- [ ] Usar tokens CSS para cores/espaçamento
- [ ] Documentar em comentários JSDoc
- [ ] Exportar em `components/index.ts`

---

## 🚀 Performance Tips

✅ Memoize componentes reutilizados
```tsx
export default React.memo(Button)
```

✅ Use className em vez de style quando possível
```tsx
// Bom
<button className="botao botao-principal">

// Menos ideal para muitos elementos
<button style={{ background: 'var(--gradient-gold)' }}>
```

✅ Lazy load imagens
```tsx
<img src={photo} alt="avatar" loading="lazy" />
```

---

**Mais exemplos**: Veja código fonte em `src/pages/` para implementações reais!
