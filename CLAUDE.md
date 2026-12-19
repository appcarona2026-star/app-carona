# Carona da Igreja

Aplicativo web (PWA) para a comunidade da igreja: quem vai de carro oferece vagas, quem precisa pede carona, e todos podem encontrar a célula mais próxima de casa. Não é um "Uber": não há rastreamento em tempo real nem pagamento. O contato é feito pelo WhatsApp.

## Stack

- React + TypeScript + Vite (pasta raiz do repositório)
- react-router-dom para as telas
- Supabase: login (e-mail e senha), banco Postgres com RLS, Storage para fotos
- Leaflet + OpenStreetMap para o mapa; Nominatim para converter endereço em coordenadas
- Hospedagem na Vercel (deploy automático a cada push na branch `main`)

## Estrutura

```
src/
  main.tsx            BrowserRouter e importação dos estilos
  App.tsx             sessão do Supabase + rotas
  lib/supabase.ts     cliente Supabase (lê as chaves de variáveis de ambiente)
  components/
    AppShell.tsx      layout responsivo (bottom nav mobile, sidebar desktop)
    Layout.tsx        header com logo, foto, menu inferior
    Versiculo.tsx     janela de versículo ao abrir, sem repetir (tabela versiculos_vistos)
  pages/
    Login.tsx         entrar e cadastrar (cria a linha em perfis); redesenhada 17-18/12
    Caronas.tsx       lista de vagas e formulário de oferecer carona
    Pedidos.tsx       pedidos de carona
    Celulas.tsx       mapa e busca da célula mais próxima
    Perfil.tsx        dados e foto de perfil
    Pendente.tsx      tela de quem aguarda aprovação (aceita o código de convite)
    Aprovacoes.tsx    lista de cadastros para aprovar (só responsáveis)
  data/versiculos.ts  lista de versículos
  assets/
    logo-carvalhos-512.png       marca da Igreja (PNG, fundo transparente)
    logo-carvalhos-256.png       favicon da marca
    logo-carvalhos-transparente.png  cópia extra com fundo transparente
  styles/
    tema.css          cores, fonte e medidas; atualizado 17/12 com variáveis gold
    base.css          cartões, campos, botões, avisos; proteção SVG adicionada 18/12
    login.css         novo arquivo 17/12: campos .field com flex, painel esquerdo
    responsive.css    5 breakpoints mobile-first (320, 375, 414, 768, 1280px)
    telas.css         cabeçalho, menu, versículo, mapa, perfil
public/
  favicon.png         cópia de logo-carvalhos-256.png
index.html            meta tags PWA adicionadas 18/12
vercel.json           reescreve todas as rotas para index.html
```

## Banco de dados (Supabase)

Tabelas: `perfis`, `caronas`, `pedidos`, `celulas`, `versiculos_vistos`. Bucket de Storage: `fotos`.

- RLS ligada em todas as tabelas. Usuário logado lê tudo (exceto `versiculos_vistos`, que é só do próprio usuário) e só altera o que é dele (`auth.uid()`).
- Células só são lidas pelo app. O cadastro é feito pelo painel do Supabase ou por importação CSV.
- Como o acesso automático da API a tabelas novas está desligado, toda tabela nova precisa de `grant ... to authenticated` além das policies.
- Mudanças de banco devem ser feitas por SQL e guardadas em `supabase/` neste repositório.

## Regras de segurança

- Código de convite: quem digita o código certo (tabela `config_convite`, validado pela função `usar_convite`) é aprovado automaticamente, com limite de 10 tentativas erradas por conta. Responsáveis veem e trocam o código na aba Aprovar. SQL em `supabase/convite.sql`.
- Aprovação de cadastro (alternativa quando a pessoa não tem o código): `perfis.aprovado` começa em `false`. Quem não está aprovado vê só a tela "Pendente" e o banco não devolve caronas, pedidos, células nem perfis de outras pessoas (policies com `sou_aprovado()`). `perfis.admin` marca os responsáveis, que aprovam em /aprovacoes pela função `aprovar_cadastro`. Os campos `aprovado` e `admin` não podem ser alterados pelo app (grant por coluna). O SQL está em `supabase/seguranca.sql`.
- Nunca commitar `.env.local`. Ele tem `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
- Só a chave pública (anon/publishable) vai no app. Nunca usar a chave `service_role` ou `secret` no código, na Vercel ou no repositório.
- Endereço completo e telefone são dados de pessoas reais: exibir só para usuários logados, e o endereço só depois de o usuário pedir ("Ver endereço").
- Não pedir CPF. Não é necessário.
- Nunca colocar dados reais (células, telefones) em repositório público ou de portfólio.

## Como rodar

```
npm install
npm run dev
```

Criar `.env.local` na raiz com as duas variáveis acima (pedir os valores a quem administra o Supabase). Rodar só um `npm run dev` por vez.

## Fluxo de trabalho com Git

- Branch principal: `main`. Cada tarefa em uma branch própria, depois pull request.
- Antes de começar: `git pull`.
- Commits pequenos, com mensagem em português descrevendo a mudança.
- Cada push na `main` publica na Vercel.

## Histórico de alterações

### 17/12/2026 – Redesign da tela de Login e refactor responsivo

**O que mudou:**
- Tela de Login totalmente redesenhada com tema preto + dourado
- Painel esquerdo (desktop) com boas-vindas, painel direito com formulário
- Estrutura de campos alterada de position:absolute para flex (.field, .field-box, .field-input)
- Logo substituída: JPG → PNG 512/256 com fundo transparente e srcset responsivo
- Novo arquivo `src/styles/login.css` (400+ linhas)
- Novo arquivo `src/styles/responsive.css` com 5 breakpoints (320, 375, 414, 768, 1280px)
- AppShell.tsx: layout responsivo com renderização condicional dos painéis
- Home.tsx: ajustes de responsive

**Commits:**
- fe1cd64: feat: redesign login page – 817 insertions
- 056eccc: fix: resolve TypeScript build errors
- 582d185: Merge branch main (conflict resolution)
- 9dc5ea6: fix: hide login left panel on mobile
- 40b1e4d: fix: use imported logo + stronger mobile hiding
- 3a4bd70: fix: properly hide left panel using grid layout
- 66b14f5: fix: conditionally render left panel only on desktop

**Raiz do problema:**
- Global `input[type="email"]` rule em base.css tinha `width: 100%; padding: 1rem; display: block` conflitando com flex
- SVG icons herdavam `max-width: 100%` do pai, ficavam gigantes
- position:absolute + padding-left approach era unreliável em mobile

**Decisão:**
- Trocar posição absoluta por flex (mais semântico, mais confiável)
- useEffect + estado React para renderização condicional (melhor que CSS display:none)
- `all: unset` em `.field-input` para limpar herança

### 18/12/2026 – Correções de ícones, logo PNG, meta tags PWA

**O que mudou:**
- Login input icons sizing: ajustes de padding e width/height explícitos (20px)
- Box-shadow de foco: de inset para `0 0 0 2px var(--color-gold-primary)` (elimina corte em borda)
- Logo substituída novamente: logo-carvalhos-512.png e logo-carvalhos-256.png (PNG com transparência)
- Favicon: `public/favicon.png` (cópia de 256px)
- Ícone de carro (Caronas): redesenhado com view lateral, rodas visíveis
- index.html: meta tags PWA adicionadas (theme-color, apple-mobile-web-app-capable)
- Proteção SVG global em base.css: `svg[width][height] { max-width: none; }`
- Redução de !important (mantém só em -webkit-autofill)

**Commits:**
- 465a74f: fix: login input icon sizing and text overlap
- 3e64373: refactor: replace logo with PNG versions + improve car icon

**Correção implementada:**
- Usando srcset: `logo-carvalhos-512.png 2x` para retina, `logo-carvalhos-256.png 1x` para padrão
- Radial-gradient glow em vez de drop-shadow (mais premium, sem distorção)
- SVGs com `width="20" height="24"` sempre presentes em HTML

---

## Decisões de produto

- Um único app, com as funções de dar e pedir carona.
- Interface em português do Brasil, simples, pensada para celular.
- Identidade visual: preto e dourado (logo da Igreja no header).
- Versículo ao abrir o app, sem repetir para o mesmo usuário, até acabar a lista.

## Identidade visual e tema (atualizado 17-18/12/2026)

**Paleta de cores** (definida em `src/styles/tema.css`):
- Fundo primário: #000000 (preto puro)
- Fundo secundário: #0D0D0D (preto levemente cinzento)
- Surface (cards): #161616
- Ouro primário: #D4AF37 (dourado principal)
- Ouro luz: #F5D77A (destaque, hover)
- Ouro escuro: #8A6A1F (sombras, gradientes)
- Texto primário: #F5F1E6 (bege claro)
- Texto secundário: #A8A08C (bege médio)
- Gradiente de ouro: `linear-gradient(135deg, #8A6A1F 0%, #D4AF37 40%, #F5D77A 60%, #B8860B 100%)`

**Logo e marca:**
- Arquivo: `logo-carvalhos-512.png` (512×512px, fundo transparente, PNG)
- Redimensionamento via srcset: `logo-carvalhos-512.png 2x` para retina, `logo-carvalhos-256.png 1x` para padrão
- Efeito visual: radial-gradient dourado (glow) em vez de drop-shadow
- Favicon: `public/favicon.png` (cópia de logo-carvalhos-256.png)
- Meta tags PWA: theme-color (#000000), apple-mobile-web-app-capable, etc.

**Tipografia:**
- Fonte padrão: sistema operacional (stack genérico)
- Escala responsiva: `src/styles/responsive.css` define tamanhos por breakpoint

**Componentes base:**
- Cartões: background #161616, border dourado, padding responsivo
- Botões: background dourado (#D4AF37), texto preto, sem borda, 48px altura mínima mobile
- Campos de entrada: estrutura flex (.field, .field-box, .field-input) com ícones SVG 20×24px

## Componentes de interface (atualizado 17-18/12/2026)

**Estrutura de campos (nova em 17/12):**
```css
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-box {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 48px;
  padding: 0 14px;
  background: var(--color-surface);
  border: 1px solid var(--color-border-gold);
  border-radius: 6px;
}

.field-icon {
  flex: 0 0 20px;
  width: 20px;
  height: 20px;
  color: var(--color-text-secondary);
}

.field-input {
  flex: 1;
  all: unset;
  box-sizing: border-box;
  color: var(--color-text-primary);
  font-size: 1rem;
}

.field-input::placeholder {
  color: var(--color-text-secondary);
}

.field-input:focus {
  outline: none;
  box-shadow: 0 0 0 2px var(--color-gold-primary);
}
```

**Tela de Login (redesenhada 17-18/12):**
- Painel esquerdo (desktop ≥1280px): background #0D0D0D com mensagem de boas-vindas
- Painel direito (todos os breakpoints): background #000000 com formulário
- Mobile (<1024px): painel único, full-width
- Renderização condicional via useEffect + estado React (não CSS display:none)
- Campos email/senha: .field-box com SVG icon (20×24px)
- Botões: 100% width mobile, 200px desktop, altura 48px
- Logo: srcset responsivo, radial-gradient glow
- Correcção 18/12: box-shadow de foco em 2px ouro (sem inset)

**Ícones SVG:**
- Dimensões fixas: 20×20px ou 20×24px (nunca deixar herdar)
- stroke-width: 1.5-1.75 para consistência
- Proteção global em `base.css`: SVGs com width/height explícitos não sofrem herança de max-width
- Exemplo: ícone de carro (Caronas): view lateral com rodas, cores tema
- Atributos HTML: `width="20" height="24"` sempre presentes

**Menu e navegação:**
- Mobile (<1024px): menu original
- Desktop (≥1024px): sidebar com itens verticals
- AppShell.tsx: renderiza layout responsivo com useMediaQuery ou grid/flexbox

**Autofill (Supabase auth):**
- Chrome/Edge: `-webkit-autofill` com background transparente e texto ouro
- Texto de autofill: cores tema (ouro para destaque, bege para secundário)
- Delay 5s recomendado para evitar piscagem

## Armadilhas de CSS (lições aprendidas 17-18/12)

1. **Herança de max-width em SVGs:**
   - Global `input, svg { max-width: 100%; }` faz ícones ficarem gigantes
   - Solução: `svg[width][height] { max-width: none; }` ou definir width/height fixo em HTML

2. **Conflitos de regra global input:**
   - `input { width: 100%; padding: 1rem; display: block; }` quebra flex layouts
   - Solução: usar `all: unset` em `.field-input`, depois redefinir border, background, etc.
   - Nunca position:absolute + padding-left para ícones (unreliável)

3. **position:absolute com padding:**
   - Combinação causa misalignment e cortes em mobile
   - Substituir por flex: `.field-box { display: flex; gap: 10px; }`

4. **!important espalhado:**
   - Reduz cascata CSS, dificulta overrides
   - Manter só em autofill (-webkit-autofill) onde não há alternativa

5. **Renderização condicional:**
   - CSS `display: none` ou `left: -9999px` não funcionam bem em SSR/rehydrate
   - React useEffect + estado é mais confiável para mostrar/ocultar painéis desktop/mobile

## Divisão de trabalho

- Design e aparência: pasta `src/styles` e imagens em `src/assets`. Quem cuida do design altera somente CSS e imagens, sem mudar lógica, nomes de campos ou chamadas ao Supabase. Redesign 17-18/12 criou login.css e responsive.css; logo PNG nova; ícones SVG melhorados.
- Código e banco: `src/pages`, `src/components`, `src/lib` e SQL. Mudanças na estrutura de uma tela passam por pull request.
- Cores e medidas ficam em `src/styles/tema.css`. Não colocar estilos nem cores fixas dentro dos arquivos `.tsx` (use `className`). A exceção são as cores dos pinos do mapa, que o código lê das variáveis do tema.
- Classes novas que servem para várias telas vão em `base.css`; as específicas de uma parte, em `telas.css`. Novas classes 17/12: .field, .field-box, .field-input, .field-icon, .field-action em base.css e login.css.
- No `Login.tsx`, o campo "Código de convite" e a chamada `usar_convite` fazem parte da lógica de segurança e não podem ser removidos em ajustes de design.

## Regra de trabalho

Ao concluir cada tarefa, antes do commit, atualize este arquivo com o que mudou (telas, tabelas, decisões e pendências), sem incluir chaves ou senhas.

## Pendências

1. Importar as 600 células reais (PDF): organizar em CSV, converter endereço em latitude/longitude e importar para `celulas`. As 10 células atuais são de teste.
2. Ampliar a lista de versículos (hoje são 16), conferindo a fonte e os direitos da tradução.
3. Configurar a URL do site em Authentication > URL Configuration. "Confirm email" fica desligado enquanto a aprovação manual existir; se for ligado, configurar SMTP próprio.
4. Possível tela de administração para cadastrar células sem entrar no Supabase.
5. Teste com um grupo pequeno antes de divulgar.
6. Definir quem são os responsáveis que aprovam cadastros (marcar `admin` no Supabase) e trocar o código de convite inicial por um fácil de divulgar.
7. Aplicar estrutura .field a outras páginas (Caronas, Pedidos, Perfil) além de Login (planejado pós-17/12).
8. Remover !important de outras partes do CSS (mantém só em autofill).
9. Validação visual em resoluções: 320px, 375px, 414px, 768px, 1280px (testes iniciados 17/12, contínuos).
10. Logo SVG vetorial (atualmente PNG) – avaliar se é prioridade.
11. Decidir se o app usa `AppShell.tsx` ou `Layout.tsx` (o `App.tsx` usa o `Layout`, que tem o versículo e a aba Aprovar) e remover o que não for usado.