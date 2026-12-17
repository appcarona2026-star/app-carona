# Guia de Ícones SVG Profissionais

## 📌 Ícones Implementados

Todos os ícones seguem o padrão:
- **Stroke width**: 1.5px (linha fina e profissional)
- **Cor**: `var(--color-gold-primary)` ou `var(--color-text-primary)` ou `currentColor`
- **Tamanho**: 16px a 48px (escalonável)
- **Estilo**: Lucide/Phosphor (minimalista, limpo)

---

## 🚗 Ícones de Transporte

### Carro (Ofertar Carona)
```tsx
<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold-primary)" strokeWidth="1.5">
  <path d="M18 8h1a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-10a4 4 0 0 1 4-4h1" />
  <circle cx="7" cy="20" r="2" />
  <circle cx="17" cy="20" r="2" />
  <path d="M6 8V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
</svg>
```

### Relógio/Tempo
```tsx
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <circle cx="12" cy="12" r="10" />
  <polyline points="12 6 12 12 16 14" />
</svg>
```

### Localização/Mapa
```tsx
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
  <circle cx="12" cy="10" r="3" />
</svg>
```

### Calendário
```tsx
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
  <line x1="16" y1="2" x2="16" y2="6" />
  <line x1="8" y1="2" x2="8" y2="6" />
  <line x1="3" y1="10" x2="21" y2="10" />
</svg>
```

---

## 👤 Ícones de Perfil

### Usuário/Perfil
```tsx
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
  <circle cx="12" cy="7" r="4" />
</svg>
```

### Usuários/Pessoas
```tsx
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
  <circle cx="9" cy="7" r="4" />
  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
</svg>
```

---

## 🔄 Ícones de Navegação (Bottom Menu)

### Casa/Início
```tsx
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  <polyline points="9 22 9 12 15 12 15 22" />
</svg>
```

### Busca/Filtro
```tsx
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <circle cx="11" cy="11" r="8" />
  <path d="m21 21-4.35-4.35" />
</svg>
```

### Adicionar/Plus
```tsx
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <circle cx="12" cy="12" r="10" />
  <path d="M12 7v10M7 12h10" />
</svg>
```

### Histórico/Lista
```tsx
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <line x1="8" y1="6" x2="21" y2="6" />
  <line x1="8" y1="12" x2="21" y2="12" />
  <line x1="8" y1="18" x2="21" y2="18" />
  <line x1="3" y1="6" x2="3.01" y2="6" />
  <line x1="3" y1="12" x2="3.01" y2="12" />
  <line x1="3" y1="18" x2="3.01" y2="18" />
</svg>
```

### Configurações/Perfil
```tsx
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <circle cx="12" cy="12" r="1" />
  <path d="M12 1v6m6.364 1.636l-4.243 4.243M19 12h6m-1.636 6.364l-4.243-4.243M12 19v6M4.636 17.364l-4.243-4.243M5 12H-1m1.636-6.364l-4.243 4.243" />
</svg>
```

---

## 📱 Ícones de Ações

### WhatsApp
```tsx
// Usar `.botao-whatsapp` class em vez de emoji
<Button variant="whatsapp">
  Chamar
</Button>
```

### Enviar/Submit
```tsx
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <line x1="22" y1="2" x2="11" y2="13" />
  <polygon points="22 2 15 22 11 13 2 9 22 2" />
</svg>
```

### Voltar/Anterior
```tsx
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <path d="M19 12H5M12 19l-7-7 7-7" />
</svg>
```

### Fechar
```tsx
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <line x1="18" y1="6" x2="6" y2="18" />
  <line x1="6" y1="6" x2="18" y2="18" />
</svg>
```

### Mais/Menu
```tsx
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <circle cx="12" cy="5" r="1" />
  <circle cx="12" cy="12" r="1" />
  <circle cx="12" cy="19" r="1" />
</svg>
```

---

## 🎨 Ícones de Estados

### Carregando
```tsx
// Use classe `.botao-carregando` automaticamente
// Spinner aparece via CSS animation
```

### Sucesso/Verificado
```tsx
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="1.5">
  <polyline points="20 6 9 17 4 12" />
</svg>
```

### Alerta/Warning
```tsx
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-warning)" strokeWidth="1.5">
  <path d="M12 2l10 20H2L12 2z" />
  <line x1="12" y1="9" x2="12" y2="13" />
  <line x1="12" y1="17" x2="12.01" y2="17" />
</svg>
```

### Erro
```tsx
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-error)" strokeWidth="1.5">
  <circle cx="12" cy="12" r="10" />
  <line x1="15" y1="9" x2="9" y2="15" />
  <line x1="9" y1="9" x2="15" y2="15" />
</svg>
```

### Info
```tsx
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-info)" strokeWidth="1.5">
  <circle cx="12" cy="12" r="10" />
  <line x1="12" y1="16" x2="12" y2="12" />
  <line x1="12" y1="8" x2="12.01" y2="8" />
</svg>
```

---

## 🗺️ Ícones de Mapa

### Marcador no Mapa
```tsx
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
  <circle cx="12" cy="10" r="3" />
</svg>
```

### Rota/Trajeto
```tsx
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  <circle cx="6" cy="5" r="3" />
  <circle cx="18" cy="19" r="3" />
  <path d="M9 6.82C10.5 8.5 11 11 11 15c0 4-1.5 7.5-3 8M15 18.18c-1.5-1.68-2-4.18-2-8.18 0-4 1.5-7.5 3-8" />
</svg>
```

---

## 📋 Como Usar Ícones

### Em Componentes React

```tsx
// Simples
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  {/* paths */}
</svg>

// Com cor do tema
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold-primary)" strokeWidth="1.5">
  {/* paths */}
</svg>

// Com classe CSS
<svg className="icone-acao" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
  {/* paths */}
</svg>
```

### Em CSS (SVG inline)

```css
.icon {
  width: 24px;
  height: 24px;
  stroke: var(--color-text-primary);
  stroke-width: 1.5;
  fill: none;
}
```

### Padrão de ViewBox

Todos os ícones usam `viewBox="0 0 24 24"` para consistência e escalabilidade.

---

## 🎯 Melhores Práticas

✅ **Use SVG inline** para melhor performance
✅ **Sempre defina strokeWidth** (1.5px padrão)
✅ **Use `currentColor`** para herança de cor
✅ **Mantenha viewBox 24x24** para consistência
✅ **Use token colors** em vez de hex
❌ **Evite usar emojis** (usar SVG ao invés)
❌ **Não faça fill solid** sem necessidade

---

## 🔄 Componentes com Ícones Integrados

| Componente | Ícone Incluído |
|------------|---|
| Button | Nenhum (use SVG em volta) |
| Card | Nenhum |
| Avatar | Badge de verificação |
| Input | Nenhum (placeholder é suficiente) |
| Alert | Nenhum (usar cor de borda) |
| Chip | X para remover |
| Layout Bottom Nav | 5 ícones (Lucide) |

---

## 📚 Referência Rápida

```tsx
// Tamanho grande (títulos, destaques)
<svg width="48" height="48" ... />

// Tamanho médio (ações principais)
<svg width="24" height="24" ... />

// Tamanho pequeno (texto inline)
<svg width="16" height="16" ... />
```

---

**Todos os ícones são profissionais, sem emojis, seguindo padrão Lucide/Phosphor.**
