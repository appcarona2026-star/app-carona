# 🧪 Guia de Teste de Responsividade

## 📱 Como Testar Localmente

### No Navegador (DevTools)

1. Abra http://localhost:5173/
2. Pressione **F12** (ou Cmd+Option+I no Mac)
3. Clique no ícone de dispositivo (ou Ctrl+Shift+M)
4. Selecione diferentes dispositivos

### Dispositivos para Testar

**Mobile:**
- ✅ iPhone SE (375x667)
- ✅ iPhone 14 (390x844)
- ✅ iPhone 15 (393x852)
- ✅ Pixel 7 (412x915)
- ✅ Galaxy S21 (360x800)

**Tablet:**
- ✅ iPad Mini (768x1024)
- ✅ iPad (1024x1366)
- ✅ iPad Pro 11" (1024x1366)
- ✅ iPad Pro 12.9" (1024x1366)

**Desktop:**
- ✅ Notebook 13" (1366x768)
- ✅ Desktop 15" (1920x1080)
- ✅ Desktop 27" (2560x1440)
- ✅ Ultrawide (3440x1440)

---

## ✅ Checklist de Teste

### Em CADA dispositivo, verificar:

#### Layout
- [ ] **Sem scroll horizontal** em nenhum tamanho
- [ ] **Bottom nav** visível em mobile (<1024px)
- [ ] **Sidebar** visível em desktop (≥1024px)
- [ ] **Conteúdo centralizado** e legível
- [ ] **Nenhum elemento sobreposto**
- [ ] **Padding lateral apropriado** para cada tamanho

#### Tipografia
- [ ] **Títulos legíveis** (não muito pequenos/grandes)
- [ ] **Texto corpo** de 14-16px em mobile, escala até desktop
- [ ] **Contraste** suficiente (branco em preto)
- [ ] **Sem quebra de palavras estranhas**

#### Componentes
- [ ] **Botões clicáveis** (mín 44x44px)
- [ ] **Cards** com padding correto
- [ ] **Inputs** responsivos
- [ ] **Imagens** não esticam/encolhem errado
- [ ] **Avatares** com tamanho apropriado

#### Navegação
- **Mobile**: 
  - [ ] 5 abas no bottom nav
  - [ ] Ícones SVG visíveis
  - [ ] Labels legíveis
  - [ ] Safe area bottom respeitada (iPhone com home button)

- **Desktop**:
  - [ ] Sidebar esquerda 280px
  - [ ] 5 itens com ícone + label
  - [ ] Logo redonda no topo
  - [ ] Avatar + sair na base
  - [ ] Hover effects funcionam

#### Interação
- [ ] **Hover**: Cores mudam, brilho dourado (desktop)
- [ ] **Clique**: Feedback visual
- [ ] **Focus**: Outline/indicador visível
- [ ] **Keyboard**: Tab navega, Enter submete

---

## 🔄 Teste de Resize

1. Abra DevTools
2. Redimensione a janela de **320px até 1920px**
3. **Sem recarregar a página**, observe:
   - [ ] Layout muda suavemente
   - [ ] Bottom nav desaparece em 1024px
   - [ ] Sidebar aparece em 1024px
   - [ ] Tipografia escala continuamente
   - [ ] Nenhum "salto" visual

---

## 📱 Teste em Dispositivo Real (iPhone)

1. No seu PC, rode: `npm run dev -- --host`
2. Pegue seu IP local (ex: 192.168.1.100)
3. No iPhone, acesse: `http://192.168.1.100:5173`
4. Teste em portrait e landscape:
   - [ ] Home layout ok
   - [ ] Bottom nav acessível
   - [ ] Toques funcionam (não muito pequenos)
   - [ ] Safe area (notch) respeitada

---

## 🎨 Teste Visual

### Cores (Preto + Dourado)
- [ ] Fundo preto (#000000)
- [ ] Cards cinza escuro (#161616)
- [ ] Texto branco quente (#F5F1E6)
- [ ] Dourado (#D4AF37) em títulos e botões
- [ ] Gradiente dourado em elementos principais

### Tipografia
- [ ] Títulos em Cormorant Garamond (serifada)
- [ ] Corpo em Inter (sans-serif)
- [ ] Nenhuma fonte ficar muito pequena (<12px)

### Espaçamento
- [ ] Padding lateral: 16px (mobile), 24-32px (desktop)
- [ ] Gap entre cards: 16px consistente
- [ ] Alinhamento vertical coerente

---

## 🎯 Teste de Funcionalidade

### Home
- [ ] Saudação personalizada
- [ ] Próximo culto destacado
- [ ] Grid 2 colunas de ações (mobile: 1 coluna)
- [ ] Caronas próximas listadas

### Caronas
- [ ] Formulário funciona
- [ ] Cards de carona aparecem
- [ ] Botão WhatsApp redireciona
- [ ] Grid responsivo (1→2→3 colunas)

### Pedir Carona
- [ ] Formulário funciona
- [ ] Pedidos aparecem
- [ ] Botões funcionam

### Células (Mapa)
- [ ] Mapa carrega em mobile (full width)
- [ ] Mapa carrega em desktop (lado direito)
- [ ] Busca por endereço funciona
- [ ] Localização funciona

### Perfil
- [ ] Avatar carrega
- [ ] Formulário responsivo
- [ ] Upload de foto funciona
- [ ] Dados salvam

### Login
- [ ] Form responsive
- [ ] Mobile: fullscreen
- [ ] Desktop: card centralizado
- [ ] Autenticação funciona

---

## 📊 Teste de Performance

### Em DevTools → Performance

1. Grave 5 segundos de interação
2. Verifique:
   - [ ] Sem jank (60fps)
   - [ ] Transições suaves (200-300ms)
   - [ ] Nenhuma reflow excessivo
   - [ ] FCP < 1s
   - [ ] LCP < 2.5s

### Em DevTools → Lighthouse

1. Run audit
2. Verifique:
   - [ ] Performance > 80
   - [ ] Accessibility > 90
   - [ ] Best Practices > 90
   - [ ] SEO > 90

---

## 🔊 Teste de Acessibilidade

### Keyboard Navigation
- [ ] Tab entre botões
- [ ] Esc fecha modais
- [ ] Enter submete formulários
- [ ] Focus visível em tudo

### Contraste
- [ ] DevTools audit mostra WCAG AA
- [ ] Texto em branco/dourado em preto legível
- [ ] Sem contraste vermelho/marrom

### Screen Reader (opcional)
- [ ] Labels associadas em inputs
- [ ] Buttons com texto descritivo
- [ ] Images com alt text
- [ ] Landmarks (header, nav, main)

---

## 🎬 Teste de Animações

- [ ] Fade in suave (200ms)
- [ ] Hover states legíveis
- [ ] Nenhuma animação errada ou congelada
- [ ] Respeita `prefers-reduced-motion`
  - [ ] No Firefox DevTools: Settings → Accessibility → Toggle "Reduce motion"
  - [ ] Verificar que animações diminuem para 0.01ms

---

## 📸 Screenshots para Documentar

Tire screenshots em:
- 320px (mobile pequeno)
- 480px (mobile padrão)
- 768px (tablet)
- 1024px (desktop pequeno)
- 1920px (desktop grande)

De:
- [ ] Home
- [ ] Caronas
- [ ] Perfil
- [ ] Em mobile + desktop lado-a-lado

---

## 🐛 Bugs Comuns a Verificar

- [ ] **Scroll horizontal**: Nenhum em nenhum tamanho
- [ ] **Texto cortado**: Nenhum elemento deve ter `overflow: hidden` problemático
- [ ] **Botões pequenos**: Mínimo 44x44px
- [ ] **Hover em mobile**: Sem dependência em :hover
- [ ] **Sidebar colapsada**: Não encolhe em desktop
- [ ] **Bottom nav colapsada**: Aparece corretamente em mobile
- [ ] **Modais**: Centrado em desktop, bottom sheet em mobile
- [ ] **Imagens**: Não esticam em 4K
- [ ] **Tipografia**: Não fica microscópica em mobile pequeno
- [ ] **Safe areas**: Respeitadas em iPhone com notch

---

## ✅ Checklist Final de Publicação

Antes de fazer deploy:

- [ ] Teste em 320px (iPhone SE)
- [ ] Teste em 390px (iPhone 14)
- [ ] Teste em 768px (iPad)
- [ ] Teste em 1024px (Desktop pequeno)
- [ ] Teste em 1920px (Full HD)
- [ ] Sem scroll horizontal em nenhum tamanho
- [ ] Tipografia fluida funciona
- [ ] Bottom nav aparece em <1024px
- [ ] Sidebar aparece em ≥1024px
- [ ] Lighthouse scores > 80
- [ ] WCAG AA contrast validado
- [ ] Nenhum console.error
- [ ] Nenhum console.warning relacionado a React

---

## 🚀 Deploy

Quando tudo estiver ok:

```bash
git add .
git commit -m "feat: responsividade mobile-first completa"
git push origin main
```

Vercel detecta e faz deploy automaticamente!

---

**Data**: Janeiro 2024
**Status**: 🧪 Pronto para Testes
