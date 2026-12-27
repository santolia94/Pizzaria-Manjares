# Pizzaria Manjares — hospedar no Render (grátis)

Este pacote é o site completo da **Pizzaria Manjares**, pronto para hospedar
**fora do Muse**, sem aquela barra no topo — só a marca da pizzaria.

O que já vem pronto:

- **Página inicial** com logomarca em círculo (como foto de perfil), horário,
  locais de entrega com taxas (Floriano R$ 7 · Barão de Grajaú R$ 9) e se está
  **aberto ou fechado**.
- Quatro opções: **Cardápio** ("Faça seu pedido"), **Novidades** ("Conheça as
  novidades da nossa pizzaria"), **Promoções** e **Combos** — e a escolha do
  **tema** nas cores **vermelho, azul e laranja**.
- **Sacolinha "Ver meu pedido"** com quantidade e botão **Excluir** em cada
  item; pedido finalizado pelo **WhatsApp** com a mensagem pronta.
- **Adicionais** com valor próprio e **borda recheada**, escolhidos ao montar
  o pedido e somados no total.
- **Painel ADM protegido por senha**, em caixinhas expansíveis com setinha:
  Logomarca, A pizzaria (nome, horário, aberto/fechado, taxas, WhatsApp,
  texto do rodapé), Novidades, Promoções (cadastro completo: título, descrição, o que vai
  incluso, valor, foto, disponível/indisponível e validade inteligente por
  data de início/fim e dias da semana — o cliente só vê e pede a promoção
  dentro da validade; também dá para promover um sabor do cardápio), Combos,
  Adicionais, Itens do cardápio e Trocar a senha. Tudo salvo no servidor e
  refletido **na hora** para os clientes. A mesma logomarca aparece no topo
  do cardápio.
- O cardápio já vem com os sabores/preços reais transcritos da imagem
  (veja o fim deste arquivo); ajuste o que quiser no painel. Nenhuma senha
  vem criada — você cria a sua no primeiro acesso (veja o passo 3).

---

## Passo a passo para publicar (sem programar)

Você só precisa de contas gratuitas no GitHub e no Render, e destes arquivos.
**As contas são suas, criadas por você** — ninguém pode criar no seu lugar.

### 1. Coloque os arquivos num repositório do GitHub

1. Crie uma conta gratuita em <https://github.com> (se ainda não tiver).
2. Clique em **New repository**, dê um nome (ex.: `pizzaria-manjares`),
   deixe **Private** se preferir, e clique em **Create repository**.
3. Na página do repositório, clique em **uploading an existing file** e
   arraste **todos os arquivos desta pasta** (incluindo a pasta `public`).
   Clique em **Commit changes**.

> Não suba o arquivo `data.sqlite` se ele existir — ele é só do teste local.

### 2. Crie a conta no Render e publique com o Blueprint

1. Crie a conta gratuita em <https://render.com> (pode entrar com o GitHub).
2. No painel, clique em **New +** → **Blueprint**.
3. Conecte o repositório `pizzaria-manjares` que você acabou de criar.
4. O Render lê o arquivo `render.yaml` e mostra o que vai criar:
   o site **pizzaria-manjares** (plano free) e o banco
   **pizzaria-manjares-db** (plano free). Clique em **Apply** / **Create**.
5. Aguarde alguns minutos. Quando aparecer **Live**, o endereço do site fica
   no topo da página, algo como `https://pizzaria-manjares.onrender.com`.

### 3. Crie a senha do painel ADM (primeiro acesso)

Para ninguém criar a senha antes de você, o primeiro acesso pede um
**código de instalação** que o Render gerou sozinho:

1. No Render, abra o serviço **pizzaria-manjares** → **Environment**.
2. Copie o valor de **ADMIN_SETUP_CODE**.
3. Abra o endereço do site, toque em **Painel ADM**, cole o código,
   crie a sua senha e entre. Depois disso, o código não é mais pedido —
   só a sua senha.

### 4. Cadastre os dados reais e teste

1. No ADM: envie a **logomarca**, cadastre o **WhatsApp da pizzaria**,
   ajuste sabores/preços, adicionais, promoções, combos e novidades.
2. Abra o site como cliente, monte um pedido e finalize pelo WhatsApp
   para conferir a mensagem.
3. Só então divulgue o endereço novo (e um QR Code novo dele). O QR antigo
   aponta para a versão anterior — não divulgue mais aquele.

---

## Avisos honestos do plano gratuito

- **O site "dorme"**: no plano free do Render, depois de ~15 minutos sem
  visitas o servidor desliga; o primeiro acesso seguinte demora alguns
  segundos (pode chegar a ~1 minuto) para acordar, com a telinha de
  carregando do navegador. Depois disso, fica rápido.
- **Banco de dados gratuito expira em 30 dias**: o Postgres free do Render
  tem prazo (hoje, 30 dias) e depois é apagado. **Antes de divulgar para
  valer**, migre para um banco permanente: o plano pago mais barato do
  Render, ou um Postgres gratuito permanente como o do Neon/Supabase —
  basta trocar a variável `DATABASE_URL` nas configurações do serviço.
  Sem isso, ao expirar, cardápio/logo/senha cadastrados se perdem e o site
  volta ao cardápio inicial.
- **Sem `DATABASE_URL`**, o servidor usa um arquivo SQLite local. No Render
  free o disco é temporário: a cada reinício os dados somem. Por isso o
  `render.yaml` já cria o Postgres e liga os dois — não remova isso.
- Fotos e logomarca ficam guardadas no banco (reduzidas automaticamente);
  evite imagens gigantes.

## Para quem for mexer no código

- `server.js` — servidor Node sem framework (só a dependência `pg`, usada
  quando há `DATABASE_URL`; sem ela, usa o SQLite embutido do Node 22+).
- `public/index.html` — o site inteiro (inicial, cardápio, sacolinha, ADM).
- `render.yaml` — Blueprint do Render (site + banco, planos free).
- Rodar local: `npm install && npm start` → <http://localhost:3000>.
  Teste isolado: `DB_PATH=/tmp/manjares-teste.sqlite ADMIN_SETUP_CODE=teste npm start`.

## Sabores por tamanho
P = 1 sabor, M = até 2, G = até 3, GG = até 4. O preço é pelo tamanho (preencha o preço GG de cada pizza no ADM; sem preço GG, o tamanho GG não aparece para o cliente). Sabor especial soma o acréscimo (padrão R$ 9,00, editável no item no ADM) uma única vez por pizza. Strogonoff de Frango e Nordestina já vêm marcados como especiais.

## Cardápio real (transcrito da imagem, 27/12/2026)

- Sabores: 3 Queijos, Marguerita, Frango com Catupiry, Alho e Óleo, Frango
  com Palhas, Presunto e Queijo, Portuguesa, Napolitana, Bauru, Caipira,
  Vegetariana, Baiana, Frango, Queijo, Calabresa e Mexicana — com os
  ingredientes da imagem. Especiais: Strogonoff de Frango e Nordestina.
- Preços por tamanho: P (25 cm, 1 sabor) R$ 30,00 · M (30 cm, até 2 sabores)
  R$ 40,00 · G (35 cm, até 3 sabores) R$ 50,00 · GG (40 cm, até 4 sabores)
  R$ 70,00. Misturar sabores não muda o preço; sabor especial soma
  **R$ 9,00 uma única vez por pizza** (mesmo com os dois especiais).
- Entrega: Floriano R$ 7,00 · Barão de Grajaú R$ 9,00.
- Pagamento: Pix, débito, crédito (com acréscimo) ou espécie.
- Telefones/WhatsApp: (89) 99413-3774 e (89) 99468-0095 (o primeiro é o
  número que recebe o pedido; dá para trocar no ADM).
- **Atualização de quem já publicou:** baixe o ZIP, extraia e suba **todos**
  os arquivos de novo no GitHub ("uploading an existing file" → "Commit
  changes"); o Render republica sozinho. Na primeira subida, o servidor
  migra o banco existente uma única vez: entra o cardápio real sem duplicar,
  saem só os itens fictícios intocados, e o que você já cadastrou/editou
  (logo, fotos, preços, adicionais, combos, senha) é preservado.
