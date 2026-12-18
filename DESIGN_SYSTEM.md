# Design System - Oak Church Global

## 📋 Visão Geral

Design system premium, dark-first para o aplicativo de caronas comunitário "Carona da Igreja". Identidade visual baseada na árvore carvalho dourada do logo da Oak Church Global, com sensação luxuosa, acolhedora, moderna e confiável.

## 🎨 Paleta de Cores

### Cores Primárias
- **Background Principal**: `#000000` (preto puro)
- **Background Secundário**: `#0D0D0D` (preto profundo)
- **Superfícies (Cards)**: `#161616` com borda `rgba(212, 175, 55, 0.15)`
- **Hover de Superfícies**: `#1F1F1F`
- **Active de Superfícies**: `#2A2A2A`

### Dourado Metálico (Principal)
- **Dourado Primário**: `#D4AF37`
- **Dourado Claro**: `#F5D77A` (brilho)
- **Dourado Escuro**: `#8A6A1F` (sombras)
- **Dourado Accent**: `#B8860B`
- **Gradiente**: `linear-gradient(135deg, #8A6A1F 0%, #D4AF37 40%, #F5D77A 60%, #B8860B 100%)`

### Texto
- **Primário**: `#F5F1E6` (branco quente)
- **Secundário**: `#A8A08C` (cinza)
- **Terciário**: `#5C5646` (cinza escuro)
- **Desabilitado**: `#3C3C3C` (cinza muito escuro)
- **Inverso**: `#1A1A1A` (texto em fundo claro)

### Estados Semânticos
- **Sucesso**: `#4CAF7A`
- **Alerta**: `#E8A93C`
- **Erro**: `#D9534F`
- **Info**: `#3B9AFF`

### Bordas
- **Ouro Translúcido**: `rgba(212, 175, 55, 0.15)` (padrão), `rgba(212, 175, 55, 0.3)` (hover)
- **Sutil**: `rgba(255, 255, 255, 0.05)` (padrão), `rgba(255, 255, 255, 0.1)` (hover)

## 📐 Tipografia

### Famílias
- **Serifada (Títulos)**: Cormorant Garamond, Playfair Display
- **Sans-serif (Interface)**: Inter, Plus Jakarta Sans
- **Monospace (Código)**: Fira Code

### Escala Tipográfica
```css
--text-xs: 0.75rem    /* 12px */
--text-sm: 0.875rem   /* 14px */
--text-base: 1rem     /* 16px */
--text-lg: 1.25rem    /* 20px */
--text-xl: 1.5rem     /* 24px */
--text-2xl: 2rem      /* 32px */
--text-3xl: 2.5rem    /* 40px */
```

### Pesos
- **Light**: 300
- **Normal**: 400
- **Medium**: 500
- **Semibold**: 600
- **Bold**: 700

## 📏 Espaçamento

```css
--space-xs: 0.25rem   /* 4px */
--space-sm: 0.5rem    /* 8px */
--space-md: 1rem      /* 16px */
--space-lg: 1.5rem    /* 24px */
--space-xl: 2rem      /* 32px */
--space-2xl: 3rem     /* 48px */
--space-3xl: 4rem     /* 64px */
```

## 🔄 Raios de Borda

```css
--radius-sm: 8px
--radius-md: 12px
--radius-lg: 16px
--radius-xl: 20px
--radius-2xl: 24px
--radius-full: 9999px
```

## ⏱️ Transições

```css
--transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1)
--transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1)
--transition-slow: 300ms cubic-bezier(0.4, 0, 0.2, 1)
```

## 🌟 Sombras e Efeitos

```css
--shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.3)
--shadow-md: 0 8px 24px rgba(0, 0, 0, 0.5)
--shadow-lg: 0 16px 40px rgba(0, 0, 0, 0.7)
--glow-gold: 0 0 16px rgba(212, 175, 55, 0.4), 0 0 32px rgba(212, 175, 55, 0.2)
--glow-gold-sm: 0 0 8px rgba(212, 175, 55, 0.3)
```

## 🧩 Componentes

### Button
Classes: `.botao`, `.botao-principal`, `.botao-secundario`, `.botao-terciario`, `.botao-whatsapp`

Variantes de tamanho: `.botao-sm`, `.botao-lg`

```tsx
<Button variant="primary" size="lg" fullWidth>
  Texto do botão
</Button>
```

### Card
Classes: `.cartao`, `.cartao-elevado`, `.cartao-destacado`

```tsx
<Card variant="highlighted">
  Conteúdo do card
</Card>
```

### Input
Classes: `.campo`

Suporta floating labels com `.campo-label-floante`

```tsx
<Input label="E-mail" type="email" isFloating />
```

### Avatar
Classes: `.avatar`, `.avatar-sm`, `.avatar-md`, `.avatar-lg`, `.avatar-inicial`, `.avatar-verificado`

```tsx
<Avatar src="/foto.jpg" size="lg" verified />
```

### Chip
Classes: `.chip`, `.chip-ativo`, `.chip-removivel`

```tsx
<Chip label="Ativo" active removable onRemove={() => {}} />
```

### Alert
Classes: `.alerta`, `.alerta-info`, `.alerta-sucesso`, `.alerta-aviso`, `.alerta-erro`

```tsx
<Alert type="success" title="Sucesso!">
  Carona solicitada com sucesso.
</Alert>
```

## 📱 Responsividade

### Breakpoints
```css
--width-mobile: 480px
--width-tablet: 768px
--width-desktop: 1024px
--width-wide: 1440px
```

## 🎬 Animações e Microinterações

### Keyframes Disponíveis
- `fadeIn` - Fade in smooth
- `slideUp` - Desliza para cima
- `slideUpSheet` - Bottom sheet abre
- `pulse` - Pulsação suave
- `shimmer` - Skeleton loading shimmer
- `spin` - Carregamento giratório

### Transições
Todas as transições usam cubic-bezier(0.4, 0, 0.2, 1) para suavidade natural.

Durations padrão:
- Fast: 150ms (hover, focus)
- Base: 200ms (mudanças de cor, tamanho)
- Slow: 300ms (modais, sheets)

## 🎯 Componentes de Página

### Header
`.cabecalho` - Sticky header com logo, título degradê e botão sair
Inclui foto de perfil com hover effect

### Bottom Navigation
`.menu-inferior` - Glassmorphism com blur, 5 abas principais
Aba ativa tem fundo colorido e ponto indicador

### Modal
`.modal` - Centrado, com glassmorphism
`.modal-backdrop` - Fundo com blur

### Bottom Sheet
`.bottom-sheet` - Desliza de baixo
Inclui handle visual no topo

### Empty State
`.estado-vazio` - Flexbox centralizado
Inclui ícone, título e descrição

## 🌙 Modo Claro (Optional)

Para criar uma variante em modo claro, adicione media query:
```css
@media (prefers-color-scheme: light) {
  :root {
    --color-bg-primary: #FAF7F0;
    --color-surface: #FFFFFF;
    --color-text-primary: #1A1A1A;
    /* ... etc */
  }
}
```

## 👁️ Acessibilidade

- **Contraste WCAG AA** em todos os elementos
- **Mínimo 44px** de altura/largura para alvos de toque
- **Suporte a fonte dinâmica** com `--text-*` variables
- **Preferências de movimento reduzido** respeitadas
- **Semantic HTML** com `role`, `aria-label`, `aria-modal`
- **Suporte a teclado** em todos os componentes interativos

## 📂 Estrutura de Arquivos

```
src/
├── styles/
│   ├── tema.css        # Design tokens (variáveis CSS)
│   ├── base.css        # Componentes reutilizáveis
│   └── telas.css       # Estilos específicos de páginas
├── components/
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Avatar.tsx
│   ├── Input.tsx
│   ├── Chip.tsx
│   ├── Alert.tsx
│   ├── Layout.tsx
│   └── Versiculo.tsx
└── pages/
    ├── Home.tsx
    ├── Caronas.tsx
    ├── Pedidos.tsx
    ├── Celulas.tsx
    ├── Perfil.tsx
    └── Login.tsx
```

## 🛠️ Como Usar

### Importar Componente
```tsx
import Button from '../components/Button'

export default function MyPage() {
  return <Button variant="primary">Click me</Button>
}
```

### Usar Variáveis CSS Diretamente
```tsx
<div style={{ color: 'var(--color-gold-primary)' }}>
  Texto em dourado
</div>
```

### Criar Componente Novo
1. Crie o arquivo em `src/components/`
2. Use classes CSS de `base.css` e `telas.css`
3. Mantenha a consistência com tokens de `tema.css`
4. Exporte como default

## 🎨 Customização

Todas as cores, espaçamentos e transições estão em `tema.css`. Modificar lá impacta toda a aplicação automaticamente.

Exemplo:
```css
/* tema.css */
--color-gold-primary: #FFD700; /* Novo dourado */
```

Todos os componentes que usam `var(--color-gold-primary)` atualizam instantaneamente.

## 📝 Notas de Implementação

- **Sem !important**: Use especificidade ao invés
- **Mobile-first**: Estilos base para mobile, media queries para desk
- **Sem componentes não-utilizados**: Adicione conforme necessidade
- **Comentários estruturados**: Use para organizar seções de CSS
- **Suporte a prefers-reduced-motion**: Sempre respeite

---

**Última atualização**: 2024
**Mantido por**: Time de Design & Desenvolvimento
