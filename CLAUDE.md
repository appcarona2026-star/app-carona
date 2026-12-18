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
    Layout.tsx        header com logo, foto, menu inferior
    Versiculo.tsx     janela de versículo ao abrir, sem repetir (tabela versiculos_vistos)
  pages/
    Login.tsx         entrar e cadastrar (cria a linha em perfis)
    Caronas.tsx       lista de vagas e formulário de oferecer carona
    Pedidos.tsx       pedidos de carona
    Celulas.tsx       mapa e busca da célula mais próxima
    Perfil.tsx        dados e foto de perfil
    Pendente.tsx      tela de quem aguarda aprovação (aceita o código de convite)
    Aprovacoes.tsx    lista de cadastros para aprovar (só responsáveis)
  data/versiculos.ts  lista de versículos
  styles/
    tema.css          cores, fonte e medidas (mudar aqui muda o app todo)
    base.css          cartões, campos, botões, avisos
    telas.css         cabeçalho, menu, versículo, mapa, perfil, login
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

## Decisões de produto

- Um único app, com as funções de dar e pedir carona.
- Interface em português do Brasil, simples, pensada para celular.
- Identidade visual: preto e dourado (logo da igreja no header).
- Versículo ao abrir o app, sem repetir para o mesmo usuário, até acabar a lista.

## Divisão de trabalho

- Design e aparência: pasta `src/styles` e imagens em `src/assets`. Quem cuida do design altera somente CSS e imagens, sem mudar lógica, nomes de campos ou chamadas ao Supabase.
- Código e banco: `src/pages`, `src/components`, `src/lib` e SQL. Mudanças na estrutura de uma tela passam por pull request.
- Cores e medidas ficam em `src/styles/tema.css`. Não colocar estilos nem cores fixas dentro dos arquivos `.tsx` (use `className`). A exceção são as cores dos pinos do mapa, que o código lê das variáveis do tema.
- Classes novas que servem para várias telas vão em `base.css`; as específicas de uma parte, em `telas.css`.

## Regra de trabalho

Ao concluir cada tarefa, antes do commit, atualize este arquivo com o que mudou (telas, tabelas, decisões e pendências), sem incluir chaves ou senhas.

## Pendências

1. Importar as 600 células reais (PDF): organizar em CSV, converter endereço em latitude/longitude e importar para `celulas`. As 10 células atuais são de teste.
2. Ampliar a lista de versículos (hoje são 16), conferindo a fonte e os direitos da tradução.
3. Configurar a URL do site em Authentication > URL Configuration. "Confirm email" fica desligado enquanto a aprovação manual existir; se for ligado, configurar SMTP próprio.
4. Possível tela de administração para cadastrar células sem entrar no Supabase.
5. Teste com um grupo pequeno antes de divulgar.
6. Definir quem são os responsáveis que aprovam cadastros (marcar `admin` no Supabase).
