# Carona da Igreja - Oak Church Global

🎨 **App Mobile-First Premium com Design System Completo**

Aplicativo web (PWA) comunitário para membros da Oak Church Global compartilharem caronas para cultos, eventos e células.

## 🌟 Destaque: Design System Novo

**Janeiro 2024** - Redesign completo com identidade visual premium baseada no logo da Igreja.

- 🎨 Paleta: Preto (#000000) + Dourado Metálico (#D4AF37)
- ✨ 7 Componentes reutilizáveis em React
- 📱 100% mobile-first responsivo
- ♿ WCAG AA acessível
- 🚀 60fps smooth animations
- 📚 Documentação completa

**Comece em 2 minutos**: Veja `RESUMO_DESIGN_SYSTEM.txt`

## 📖 Documentação

| Arquivo | Conteúdo |
|---------|----------|
| **RESUMO_DESIGN_SYSTEM.txt** | 📋 Visão geral executiva (COMECE AQUI) |
| **DESIGN_SYSTEM.md** | 🎨 Especificação visual completa |
| **DESIGN_TOKENS.md** | 📐 Referência técnica de tokens |
| **COMPONENTES_EXEMPLOS.md** | 🧩 Exemplos de uso (copy-paste pronto) |
| **IMPLEMENTACAO.md** | ⚙️ Guia técnico de implementação |
| **CLAUDE.md** | 📝 Histórico anterior do projeto |

## 🚀 Quick Start

```bash
# Frontend já está rodando
http://localhost:5173/

# Para mudar tema globalmente
# Edite: src/styles/tema.css
# (Vite HMR recarrega automaticamente)
```

## 🎯 Stack

- **Frontend**: React 19 + TypeScript + Vite
- **UI**: CSS puro (sem libs extras)
- **Backend**: Supabase (Auth + Postgres RLS + Storage)
- **Mapa**: Leaflet + OpenStreetMap
- **Deploy**: Vercel (auto-deploy em push)

## 🧩 Componentes Prontos

```tsx
import { Button, Card, Avatar, Input, Alert, Chip } from '../components'

// Botão com 5 variantes
<Button variant="primary" size="lg" fullWidth>Oferecer Carona</Button>

// Card premium
<Card variant="highlighted">
  <h2>Próximo Culto</h2>
</Card>

// Avatar com verificação
<Avatar src="/foto.jpg" verified size="lg" />

// Input com validação
<Input label="E-mail" type="email" error={erro} />

// Alert
<Alert type="success">Carona solicitada!</Alert>

// Chip
<Chip label="2 vagas" active removable onRemove={() => {}} />
```

## 📁 Estrutura

```
src/
├── App.tsx                    # Roteamento
├── App.css
├── components/
│   ├── Button.tsx            # ✅ Novo
│   ├── Card.tsx              # ✅ Novo
│   ├── Avatar.tsx            # ✅ Novo
│   ├── Input.tsx             # ✅ Novo
│   ├── Alert.tsx             # ✅ Novo
│   ├── Chip.tsx              # ✅ Novo
│   ├── Layout.tsx            # 🔄 Atualizado
│   ├── Versiculo.tsx         # Mantido
│   └── index.ts              # ✅ Novo
├── pages/
│   ├── Home.tsx              # ✅ Nova página
│   ├── Caronas.tsx           # 🔄 Remasterizada
│   ├── Pedidos.tsx           # 🔄 Remasterizada
│   ├── Perfil.tsx            # 🔄 Remasterizada
│   ├── Celulas.tsx           # Mantido
│   └── Login.tsx             # Mantido
├── styles/
│   ├── tema.css              # ✅ NOVO - 100+ tokens
│   ├── base.css              # 🔄 REESCRITO - 500+ linhas
│   └── telas.css             # ✅ NOVO - 400+ linhas
├── lib/
│   └── supabase.ts           # Cliente Supabase
└── data/
    └── versiculos.ts         # Lista de versículos
```

## 🎨 Paleta de Cores

| Uso | Cor | Código |
|-----|-----|--------|
| Fundo | Preto | #000000 |
| Cards | Preto Profundo | #161616 |
| Texto | Branco Quente | #F5F1E6 |
| Dourado | Metálico | #D4AF37 |
| Destaque | Claro | #F5D77A |
| Sucesso | Verde | #4CAF7A |
| Erro | Vermelho | #D9534F |

## 📱 Telas

- ✅ **Home**: Saudação, culto destacado, ações rápidas
- ✅ **Caronas**: Oferecer carona, lista premium
- ✅ **Pedir**: Pedir carona, lista de pedidos
- ✅ **Células**: Mapa com busca por endereço
- ✅ **Perfil**: Foto, dados, estatísticas
- ✅ **Login**: Autenticação Supabase

## ✨ Destaques

- 🎯 **Mobile-first**: Otimizado para celular
- ♿ **Acessível**: WCAG AA, 44px+ alvos
- 🚀 **Rápido**: 60fps, sem dependências extras
- 🎨 **Premium**: Gradiente, glow, glassmorphism
- 📱 **Responsivo**: Funciona em tudo
- 🌙 **Dark Mode**: Padrão luxuoso
- 🔐 **Seguro**: RLS, sem secrets expostos
- 📚 **Documentado**: 4 arquivos MD + código

## 🔄 Como Estender

### Adicionar Componente Novo

```tsx
// components/MeuComponente.tsx
export default function MeuComponente({ children }) {
  return <div className="meu-componente">{children}</div>
}
```

```ts
// components/index.ts (adicionar export)
export { default as MeuComponente } from './MeuComponente'
```

```css
/* base.css ou telas.css (adicionar estilo) */
.meu-componente {
  color: var(--color-text-primary);
  padding: var(--space-md);
}
```

### Adicionar Página

```tsx
// pages/MinhaPagina.tsx
import { Button, Card } from '../components'

export default function MinhaPagina() {
  return (
    <main className="pagina">
      <h1>Título</h1>
      <Card><Button>Ação</Button></Card>
    </main>
  )
}
```

```tsx
// App.tsx (adicionar rota)
<Route path="/minha-pagina" element={<MinhaPagina />} />
```

```tsx
// Layout.tsx (adicionar link no menu)
<NavLink to="/minha-pagina" className={classeAba}>
  <svg>...</svg>
  <span>Página</span>
</NavLink>
```

### Mudar Cores Globalmente

```css
/* tema.css - uma mudança, toda app atualiza */
--color-gold-primary: #FFD700; /* novo dourado */
--color-bg-primary: #1a1a1a;   /* novo fundo */
```

## 📚 Componentes Disponíveis

### Button
```tsx
<Button variant="primary|secondary|tertiary|whatsapp|danger" 
        size="sm|md|lg"
        fullWidth
        isLoading>
  Texto
</Button>
```

### Card
```tsx
<Card variant="default|elevated|highlighted">
  Conteúdo
</Card>
```

### Avatar
```tsx
<Avatar src="/foto.jpg" 
        initial="João"
        size="sm|md|lg"
        verified />
```

### Input
```tsx
<Input label="Campo"
       type="text|email|password|tel|number|time|date"
       error={erro}
       helperText="Dica"
       isFloating />
```

### Alert
```tsx
<Alert type="info|success|warning|error"
       title="Título"
       closeable
       onClose={() => {}}>
  Mensagem
</Alert>
```

### Chip
```tsx
<Chip label="Tag"
      active
      removable
      onRemove={() => {}} />
```

## 🛠️ Variáveis CSS Úteis

```css
/* Cores */
color: var(--color-text-primary)
background: var(--color-surface)
border: 1px solid var(--color-border-gold)

/* Espaçamento */
padding: var(--space-md)      /* 16px */
margin: var(--space-lg)       /* 24px */
gap: var(--space-sm)          /* 8px */

/* Tipografia */
font-size: var(--text-lg)     /* 20px */
font-weight: var(--font-weight-bold)

/* Dimensões */
border-radius: var(--radius-lg)
transition: all var(--transition-base)

/* Efeitos */
box-shadow: var(--shadow-md)
filter: blur(10px)
```

## 📱 Responsividade

```css
/* Mobile (padrão) */
.grid { grid-template-columns: 1fr; }

/* Tablet+ */
@media (min-width: 768px) {
  .grid { grid-template-columns: 1fr 1fr; }
}
```

## 🔐 Segurança

- ✅ Chaves públicas apenas (anon_key)
- ✅ RLS ativada em todas as tabelas
- ✅ Sem secrets no repositório
- ✅ Sem scripts inline
- ✅ Sanitização via Supabase

## 🚀 Deploy

```bash
# Vercel (automático em push)
git add .
git commit -m "descrição"
git push

# Vercel detecta e faz deploy automaticamente
# App ao vivo em ~1 minuto
```

## 📞 Suporte

**Novo ao design system?**
- Leia: `RESUMO_DESIGN_SYSTEM.txt` (5min)
- Depois: `DESIGN_SYSTEM.md` (referência)
- Exemplos: `COMPONENTES_EXEMPLOS.md` (copy-paste)

**Questões técnicas?**
- Tokens: `DESIGN_TOKENS.md`
- Implementação: `IMPLEMENTACAO.md`
- Código: `src/components/` e `src/pages/`

## 📝 Notas

- Design tokens em `tema.css` - edite lá para mudar tudo
- Componentes reutilizáveis em `src/components/index.ts`
- Sem dependências extras (React + Vite + Supabase)
- 100% mobile-first
- WCAG AA acessível
- 60fps smooth animations

## 🎯 Próximas Fases

Recomendado por prioridade:
1. Splash screen e onboarding
2. Chat motorista ↔ passageiro
3. Mapa com rota em tempo real
4. "Frutos do Carvalho" (gamificação)
5. Dark/Light mode toggle

---

**Desenvolvido com 💛 para Oak Church Global**

Frontend rodando: http://localhost:5173/

v1.0 - Janeiro 2024

