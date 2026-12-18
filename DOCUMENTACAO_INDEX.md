# 📚 Índice de Documentação - Oak Church Global

## 🎯 Leia Primeiro

1. **README.md** - Visão geral do projeto e quick start
2. **RESUMO_RESPONSIVIDADE.md** - O que mudou na responsividade (este ciclo)

---

## 📱 Responsividade (Novo)

| Documento | Foco |
|-----------|------|
| **RESPONSIVIDADE.md** | Guia completo de mobile-first + desktop |
| **RESUMO_RESPONSIVIDADE.md** | Resumo executivo das mudanças |
| **TESTE_RESPONSIVIDADE.md** | Instruções de teste em todos os breakpoints |

**Iniciar por**: RESUMO_RESPONSIVIDADE.md

---

## 🎨 Design System

| Documento | Foco |
|-----------|------|
| **DESIGN_SYSTEM.md** | Visão geral completa do design |
| **DESIGN_TOKENS.md** | Referência técnica de tokens CSS |
| **ICONS_GUIDE.md** | Guia de ícones SVG profissionais |
| **COMPONENTES_EXEMPLOS.md** | Exemplos copy-paste de cada componente |

**Iniciar por**: DESIGN_SYSTEM.md

---

## ⚙️ Implementação

| Documento | Foco |
|-----------|------|
| **IMPLEMENTACAO.md** | Guia técnico anterior (pode estar desatualizado) |
| **CLAUDE.md** | Histórico do projeto (versão anterior) |

---

## 🗂️ Estrutura de Arquivos

```
src/
├── App.tsx                 # Roteamento (atualizado)
├── index.css              # Importa CSS em ordem certa
├── components/
│   ├── AppShell.tsx       # Layout adaptável (NOVO)
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Avatar.tsx
│   ├── Input.tsx
│   ├── Alert.tsx
│   ├── Chip.tsx
│   ├── Layout.tsx         # (Legado, substituído por AppShell)
│   └── Versiculo.tsx
├── pages/
│   ├── Home.tsx
│   ├── Caronas.tsx
│   ├── Pedidos.tsx
│   ├── Perfil.tsx
│   ├── Celulas.tsx
│   └── Login.tsx
├── styles/
│   ├── tema.css           # Tokens CSS (atualizado)
│   ├── responsive.css     # Layouts adaptáveis (NOVO)
│   ├── base.css          # Componentes reutilizáveis
│   └── telas.css         # Estilos específicos de páginas
└── lib/
    └── supabase.ts        # Cliente Supabase
```

---

## 🔄 O Que Mudou Esta Rodada

### ✅ Implementado

1. **tema.css**
   - Breakpoints centralizados como variáveis CSS
   - Tipografia fluida com `clamp()`
   - Padding responsivo
   - Tokens para sidebar + bottom nav
   - Safe areas para iPhone

2. **responsive.css** (NOVO)
   - Layout mobile: bottom nav + header
   - Layout desktop: sidebar + conteúdo
   - Grid auto-fit sem media queries
   - Modais adaptáveis
   - Tipografia fluida

3. **AppShell.tsx** (NOVO)
   - Detecta tamanho de tela
   - Renderiza bottom nav (<1024px)
   - Renderiza sidebar (≥1024px)
   - Reutiliza ícones SVG

4. **App.tsx** (Atualizado)
   - Import de AppShell em vez de Layout

5. **Documentação**
   - RESPONSIVIDADE.md
   - RESUMO_RESPONSIVIDADE.md
   - TESTE_RESPONSIVIDADE.md

### ❌ Não Mudou

- Lógica de negócio (Supabase integração)
- Paleta preto + dourado
- Componentes base (Button, Card, etc)
- Animações (200-300ms)
- Autenticação
- Mapa (Leaflet)

---

## 📊 Breakpoints

```css
320px  Mobile pequeno (iPhone SE)
480px  Mobile padrão
768px  Tablet
1024px Desktop (muda para sidebar)
1440px Desktop grande
```

---

## 🎯 Layout por Breakpoint

**Mobile (<1024px)**
```
[Header]
[Conteúdo]
[Bottom Nav]
```

**Desktop (≥1024px)**
```
[Sidebar] [Conteúdo]
```

---

## 💡 Decisões Principais

1. **Bottom nav sempre em mobile** → Padrão iOS/Android
2. **Sidebar sempre em desktop** → Espaço disponível
3. **Tipografia fluida** → Responsiva em qualquer tamanho
4. **Grid auto-fit** → Sem media queries necessárias
5. **AppShell inteligente** → Detecta automaticamente

---

## 🧪 Como Testar

1. Abra http://localhost:5173/
2. Pressione F12 (DevTools)
3. Clique no ícone de dispositivo (responsive mode)
4. Teste em:
   - 320px (iPhone SE)
   - 390px (iPhone 14)
   - 768px (iPad)
   - 1024px (Desktop)
   - 1920px (Full HD)

Veja **TESTE_RESPONSIVIDADE.md** para checklist completo.

---

## ✅ O Que Funciona

- ✅ Tipografia fluida (cresce com a tela)
- ✅ Grid automático (sem media queries)
- ✅ Bottom nav em mobile
- ✅ Sidebar em desktop
- ✅ Sem scroll horizontal
- ✅ Botões 44x44px mín
- ✅ Safe areas iPhone
- ✅ Componentesmóvel e desktop
- ✅ Animações suaves
- ✅ WCAG AA acessível

---

## 📝 Próximas Melhorias (Sugestões)

1. Sidebar colapsável em tablet grande
2. Drawer hamburger como alternativa
3. Swipe navigation
4. PWA offline
5. Image optimization

---

## 🚀 Deploy

```bash
git add .
git commit -m "feat: responsividade mobile-first completa"
git push origin main
```

Vercel detecta e faz deploy em ~1 minuto.

---

## 📞 Dúvidas?

| Pergunta | Vá para |
|----------|---------|
| Como mudar cores globalmente? | DESIGN_TOKENS.md |
| Como criar novo componente? | COMPONENTES_EXEMPLOS.md |
| Como testar responsividade? | TESTE_RESPONSIVIDADE.md |
| Como o layout adapta? | RESPONSIVIDADE.md |
| O que mudou? | RESUMO_RESPONSIVIDADE.md |
| Design completo? | DESIGN_SYSTEM.md |

---

## 📊 Estatísticas

| Item | Quantidade |
|------|------------|
| Arquivos CSS | 4 |
| Componentes React | 7 |
| Páginas | 6 |
| Tokens CSS | 100+ |
| Breakpoints | 5 |
| Documentação | 10+ arquivos |
| Ícones SVG | 10+ |

---

## 🎓 Stack

- **React 19** com TypeScript
- **Vite** para build
- **React Router v7** para navegação
- **Supabase** para backend
- **Leaflet** para mapa
- **CSS puro** (sem CSS-in-JS)

---

## 🔐 Segurança

- ✅ RLS ativada no Supabase
- ✅ Chaves públicas apenas (anon_key)
- ✅ Sem secrets no repositório
- ✅ Sem scripts inline
- ✅ HTTPS em produção (Vercel)

---

## 📱 Suporta

- ✅ iOS 12+
- ✅ Android 6+
- ✅ Chrome, Firefox, Safari, Edge
- ✅ iPad
- ✅ Tablets
- ✅ Desktops
- ✅ Notch do iPhone
- ✅ Barra inferior Android

---

## 🎯 Status Final

**Versão**: 2.1 (Responsividade Completa)
**Data**: Janeiro 2024
**Status**: ✅ **PRONTO PARA TESTES E DEPLOY**

Frontend: http://localhost:5173/
HMR: Ativo (mudanças em tempo real)
Documentação: Completa
Testes: Prontos

---

**Desenvolvido com 💛 para Oak Church Global - Carona da Igreja**

Comece lendo: **RESUMO_RESPONSIVIDADE.md** ↑
