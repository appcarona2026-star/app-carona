# Teste de Responsividade - Tela de Login

## Resumo das Mudanças

✅ **CSS agora carregando corretamente** - Login.css importado em main.tsx
✅ **Variáveis de cor padronizadas** - Usando --color-* e --gradient-gold do tema
✅ **Tamanhos refinados** - Logo 150px mobile, 170px tablet+, título 28px, inputs 48px (44px <360px)
✅ **Ícones centralizados** - Position relative no wrapper, top: 50% + transform translateY(-50%)
✅ **Logo sem brilho exagerado** - Radial gradient sutil em vez de drop-shadow
✅ **Sem !important desnecessário** - Usando variáveis do tema
✅ **Desktop painel esquerdo** - Renderizado apenas em ≥1024px

## Testes de Responsividade

Abra http://localhost:5173 e simule estes viewports no DevTools (F12 → Toggle Device Toolbar):

### **1. PEQUENO CELULAR - 320x568 (iPhone SE)**
- [ ] Logo máximo 150px
- [ ] Título "Bem-vindo de volta" 24px (reduzido para <360px)
- [ ] Nenhum scroll horizontal
- [ ] Ícones **centralizados verticalmente** no campo
- [ ] Botão "Entrar" e "Criar conta" com altura 44px
- [ ] Espaço entre grupos de campo: 12px
- [ ] Nenhuma cor fora do padrão (preto #000, dourado #D4AF37, branco #F5F1E6)
- [ ] Logo com fundo sutil (sem brilho)

**Esperado**: Formulário completo sem scroll, ícones perfeitos no centro, cores padrão

---

### **2. CELULAR PADRÃO - 375x667 (iPhone 12/13)**
- [ ] Logo máximo 150px
- [ ] Título "Bem-vindo de volta" 28px
- [ ] Inputs altura 48px
- [ ] Ícones centralizados verticalmente
- [ ] Todo o formulário (logo + título + 2 campos + link "Esqueci" + botão Entrar + divisor + botão Criar) cabe sem scroll
- [ ] Gap entre campos 14px
- [ ] Padding lateral 20px

**Esperado**: Layout compacto, sem scroll, 100% aproveitamento de altura

---

### **3. CELULAR GRANDE - 414x896 (iPhone 14/15)**
- [ ] Logo 170px (≥414px)
- [ ] Título 28px
- [ ] Inputs altura 48px
- [ ] Ícones centralizados
- [ ] Espaço suficiente, nenhum scroll
- [ ] Gap 14px entre campos

**Esperado**: Layout confortável com espaço

---

### **4. TABLET - 768x1024 (iPad)**
- [ ] Logo 170px (768px-1023px)
- [ ] Título 32px (media query tablet)
- [ ] Max-width do painel 450px
- [ ] Inputs altura 48px
- [ ] Painel de login centralizado
- [ ] Nenhum scroll horizontal

**Esperado**: Painel flutuante centralizado, visualmente balanceado

---

### **5. DESKTOP - 1280x720 (Laptop)**
- [ ] Painel esquerdo (#0D0D0D) com logo 120px, título "CARVALHOS DE JUSTIÇA" em Cormorant Garamond 2.5rem, tagline "Caminhar juntos é chegar mais longe"
- [ ] Painel direito com formulário
- [ ] Logo mobile **desaparece** (display: none)
- [ ] Título "Bem-vindo de volta" 28px no painel direito
- [ ] Ícones centralizados
- [ ] Cores: painel esquerdo #0D0D0D, painel direito #000000
- [ ] Gradiente radial sutil atrás dos logos (não drop-shadow)
- [ ] Altura 100dvh, nenhum scroll vertical

**Esperado**: Split layout, desktop premium, cores precisas

---

## Checklist de Cores

Usando DevTools Inspector, confirme:
- [ ] Background: #000000 (--color-bg-primary)
- [ ] Surface (inputs): #161616 (--color-surface)
- [ ] Text: #F5F1E6 (--color-text-primary)
- [ ] Text muted: #A8A08C (--color-text-secondary)
- [ ] Gold buttons: gradient #8A6A1F → #D4AF37 → #F5D77A → #B8860B
- [ ] Border inputs: rgba(212, 175, 55, 0.15) (--color-border-gold)
- [ ] Nenhum #FFFFFF, #333333, ou outros fora do padrão

---

## Estrutura HTML Esperada (sem mudanças de classe)

```
.login-container
├─ .login-panel-left (desktop only, ≥1024px)
│  └─ .login-panel-left-content
│     ├─ .login-panel-left-logo > img
│     ├─ .login-panel-left-title
│     └─ .login-panel-left-tagline
└─ .login-panel-right
   └─ .login-content
      ├─ .login-logo > img
      ├─ .login-header > h1, p
      ├─ .login-error (se houver erro)
      └─ .login-form
         ├─ .login-input-group (nome, se cadastro)
         │  ├─ label
         │  └─ .login-input-wrapper
         │     ├─ .login-input-icon (SVG)
         │     └─ input.login-input
         ├─ .login-input-group (telefone, se cadastro)
         │  └─ ...
         ├─ .login-input-group (email)
         │  └─ ...
         ├─ .login-input-group (senha)
         │  ├─ label
         │  └─ .login-input-wrapper
         │     ├─ .login-input-icon (SVG)
         │     ├─ input.login-input
         │     └─ button.login-toggle-password (SVG olho)
         ├─ a.login-forgot-password (se entrar)
         ├─ button.login-button-submit (gradiente dourado)
         ├─ .login-divider
         └─ button.login-button-secondary (border dourado)
```

---

## Próximos Passos

1. Teste em cada breakpoint acima
2. Se algum teste falhar, descreva o problema
3. Após validação, fazer commit + push ao GitHub
4. Deploy no Vercel

---

**Escala de Tamanhos Atualizada**
- Logo mobile: 150px (< 414px), 170px (≥ 414px), 120px (desktop)
- Título mobile: 28px (padrão), 24px (< 360px), 32px (tablet)
- Inputs: 48px (padrão), 44px (< 360px)
- Font inputs: 16px (padrão), 15px (< 360px)
- Labels: 14px (padrão), 13px (< 360px)
- Padding lateral: 20px (padrão), 16px (< 360px)
- Gap campos: 14px (padrão), 12px (< 360px)

