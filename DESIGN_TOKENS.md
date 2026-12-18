# Design Tokens - Oak Church Global

## 🎨 Implementação CSS

Todos os tokens estão definidos em `src/styles/tema.css` usando variáveis CSS (custom properties). Isso permite:

- ✅ Mudança global instantânea
- ✅ Dark mode e light mode
- ✅ Sem rebuild necessário
- ✅ Performance otimizada

## 📦 Usando os Tokens

### Via CSS Classes

```html
<!-- Cores -->
<div class="cartao">Fundo: cor-surface (#161616)</div>
<button class="botao botao-principal">Botão com gradiente dourado</button>

<!-- Espaçamento -->
<div style="padding: var(--space-lg)">16px de padding</div>

<!-- Tipografia -->
<h1>Titulo com serifado</h1>
```

### Via CSS Custom Properties

```css
.meu-elemento {
  color: var(--color-text-primary);
  background: var(--color-surface);
  padding: var(--space-md);
  border-radius: var(--radius-lg);
  transition: all var(--transition-base);
  box-shadow: var(--glow-gold);
}
```

### Via React (Inline Styles)

```tsx
<div style={{
  color: 'var(--color-gold-primary)',
  padding: 'var(--space-lg)',
  borderRadius: 'var(--radius-xl)'
}}>
  Elemento React com tokens
</div>
```

## 🌈 Cores Disponíveis

### Fundos
- `--color-bg-primary`: #000000 (preto puro)
- `--color-bg-secondary`: #0D0D0D (preto profundo)
- `--color-surface`: #161616 (cards)
- `--color-surface-hover`: #1F1F1F
- `--color-surface-active`: #2A2A2A

### Dourado (Principal)
- `--color-gold-primary`: #D4AF37
- `--color-gold-light`: #F5D77A
- `--color-gold-dark`: #8A6A1F
- `--color-gold-accent`: #B8860B

### Gradientes
- `--gradient-gold`: Linear gradient 135deg com metálico
- `--gradient-gold-reversed`: Linear gradient 315deg

### Texto
- `--color-text-primary`: #F5F1E6 (branco quente)
- `--color-text-secondary`: #A8A08C
- `--color-text-tertiary`: #5C5646
- `--color-text-disabled`: #3C3C3C
- `--color-text-inverse`: #1A1A1A

### Estados
- `--color-success`: #4CAF7A
- `--color-warning`: #E8A93C
- `--color-error`: #D9534F
- `--color-info`: #3B9AFF

## 📐 Tipografia

### Variáveis de Tamanho

```
xs  = 12px  (--text-xs)
sm  = 14px  (--text-sm)
base= 16px  (--text-base)
lg  = 20px  (--text-lg)
xl  = 24px  (--text-xl)
2xl = 32px  (--text-2xl)
3xl = 40px  (--text-3xl)
```

### Uso

```tsx
<p style={{ fontSize: 'var(--text-sm)' }}>Texto pequeno</p>
<h1 style={{ fontSize: 'var(--text-3xl)' }}>Título grande</h1>
```

## 📏 Espaçamento

Escala 8px (espacejamento padrão):

```
xs  = 4px   (--space-xs)
sm  = 8px   (--space-sm)
md  = 16px  (--space-md)   ← Mais usado
lg  = 24px  (--space-lg)
xl  = 32px  (--space-xl)
2xl = 48px  (--space-2xl)
3xl = 64px  (--space-3xl)
```

### Exemplos

```css
.card {
  padding: var(--space-md);      /* 16px */
  margin-bottom: var(--space-lg); /* 24px */
  gap: var(--space-sm);          /* 8px */
}
```

## 🔄 Raios de Borda

```
sm   = 8px   (--radius-sm)   ← Inputs, small elements
md   = 12px  (--radius-md)
lg   = 16px  (--radius-lg)   ← Cards padrão
xl   = 20px  (--radius-xl)
2xl  = 24px  (--radius-2xl)  ← Modals, bottom sheet
full = 9999px (--radius-full) ← Badges, avatares
```

## ⏱️ Transições

Todos com `cubic-bezier(0.4, 0, 0.2, 1)` para naturalidade:

```
fast = 150ms (--transition-fast)   ← Hover, focus
base = 200ms (--transition-base)   ← Padrão
slow = 300ms (--transition-slow)   ← Modals, animações complexas
```

### Uso

```css
button {
  transition: background var(--transition-fast),
              color var(--transition-base);
}

.modal {
  animation: slideIn var(--transition-slow);
}
```

## 🌟 Sombras

```css
--shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.3)
--shadow-md: 0 8px 24px rgba(0, 0, 0, 0.5)
--shadow-lg: 0 16px 40px rgba(0, 0, 0, 0.7)

--glow-gold: 0 0 16px rgba(212, 175, 55, 0.4), 
             0 0 32px rgba(212, 175, 55, 0.2)
--glow-gold-sm: 0 0 8px rgba(212, 175, 55, 0.3)
```

### Uso

```css
.card {
  box-shadow: var(--shadow-md);
}

.button-hover {
  box-shadow: var(--glow-gold);
}
```

## 🎯 Z-Index

Ordem de camadas:

```
dropdown         = 100
sticky           = 200
fixed            = 300
modal-backdrop   = 400
modal            = 500
popover          = 600
tooltip          = 700
notification     = 800
```

## 🏗️ Breakpoints

Mobile-first:

```css
--width-mobile:  480px  (padrão)
--width-tablet:  768px
--width-desktop: 1024px
--width-wide:    1440px
```

### Exemplo

```css
/* Mobile (padrão) */
.grid { grid-template-columns: 1fr; }

/* Tablet+ */
@media (min-width: 768px) {
  .grid { grid-template-columns: 1fr 1fr; }
}
```

## 🔄 Legado (Compatibilidade)

Para manter compatibilidade com código antigo, estes aliases estão disponíveis:

```css
--cor-fundo = --color-bg-primary
--cor-cartao = --color-surface
--cor-texto = --color-text-primary
--cor-principal = --color-gold-primary
--cor-whatsapp = #1f8a4c
/* ... etc */
```

## 📱 Modo Claro (Optional)

Para futura implementação:

```css
@media (prefers-color-scheme: light) {
  :root {
    --color-bg-primary: #FAF7F0;
    --color-surface: #FFFFFF;
    --color-text-primary: #1A1A1A;
    --color-text-secondary: #6B6558;
    /* ... */
  }
}
```

## 🎨 Customização Global

Mude um token e toda a app atualiza:

**Antes:**
```css
/* tema.css */
--color-gold-primary: #D4AF37;
```

**Depois:**
```css
/* tema.css */
--color-gold-primary: #FFD700; /* Novo dourado */
```

Todos os 500+ elementos que usam `var(--color-gold-primary)` atualizam instantaneamente! ✨

## 💡 Boas Práticas

✅ **Use tokens** em vez de cores hardcoded
```css
/* Bom */
color: var(--color-text-primary);

/* Evitar */
color: #F5F1E6;
```

✅ **Mantenha a semântica** de nomes
```css
/* Bom */
color: var(--color-text-secondary);

/* Evitar */
color: var(--color-gray-3);
```

✅ **Agrupe relacionados**
```css
/* Bom */
padding: var(--space-md);
margin: var(--space-lg);

/* Evitar */
padding: 16px;
margin: 24px;
```

✅ **Use em componentes reutilizáveis**
```tsx
/* Button.tsx */
<button style={{
  backgroundColor: 'var(--gradient-gold)',
  padding: `var(--space-md) var(--space-lg)`,
  borderRadius: 'var(--radius-full)',
}}>
```

## 📚 Referência Rápida

```css
/* Cores principais */
Fundo: var(--color-bg-primary)
Cards: var(--color-surface)
Texto: var(--color-text-primary)
Dourado: var(--color-gold-primary)

/* Espaçamento */
Pequeno: var(--space-sm)    /* 8px */
Normal: var(--space-md)     /* 16px */
Grande: var(--space-lg)     /* 24px */

/* Componentes */
Raio card: var(--radius-lg)
Raio botão: var(--radius-full)
Transição: var(--transition-base)
Sombra: var(--shadow-md)
```

---

**Leia**: `DESIGN_SYSTEM.md` para documentação completa de componentes
