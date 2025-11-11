# Gallery Manager API

## Descrição Curta

Uma API em Node.js/TypeScript que gerencia galerias de fotos. O serviço cria galerias, recebe uploads de imagens, aplica redimensionamento e marca d’água automaticamente e expõe URLs públicas (tamanho cheio e miniatura) para consumo por front-ends ou apps móveis.

## Tecnologias Utilizadas

- **Node.js & TypeScript** - runtime e tipagem do servidor.
- **Express 5** - roteamento HTTP principal e entrega de arquivos estáticos.
- **Prisma ORM** - camada de acesso ao PostgreSQL (`Gallery` e `Photo`).
- **PostgreSQL** - banco relacional utilizado para persistir galerias e fotos.
- **Multer** - recepção de uploads multipart/form-data com validação de tipo/tamanho e armazenamento temporário em `./tmp`.
- **Sharp** - processamento das imagens (resize para 1000 px, geração de thumb 200 px, aplicação da marca d’água `src/assets/watermark.png`).
- **UUID** - geração do nome único para cada arquivo salvo.
- **CORS & Express JSON/urlencoded** - parsing de payloads e liberação de acesso cross-origin.
- **tsx** - execução hot-reload do TypeScript em ambiente de desenvolvimento.

## Como Funciona

- **Fluxo HTTP**: `src/server.ts` inicializa o Express, aplica CORS e middlewares de parsing, serve `public/` como estático e delega para `src/routes/main.ts`. Os endpoints expostos são:
  - `GET /ping` - health-check.
  - `POST /galleries` - cria uma nova galeria validando o título.
  - `GET /galleries` - lista galerias com uma miniatura (quando existir).
  - `GET /gallery/:id` - retorna metadados da galeria e suas fotos.
  - `POST /upload` - recebe uma imagem (`photo`) associada a uma galeria existente.
- **Camadas de domínio**: os controllers em `src/controllers` apenas validam a entrada e direcionam o fluxo para os services. `src/services/gallery.ts` e `src/services/photo.ts` encapsulam a lógica de negócio e consultam o banco via `prisma` configurado em `src/libs/prisma.ts`, garantindo reuso e isolamento.
- **Uploads e processamento de mídia**: o middleware `upload` (`src/libs/multer.ts`) aceita apenas JPEG/PNG até 1 MB, salva temporariamente no diretório `tmp/` e passa o caminho do arquivo para o `PhotoService`. O service utiliza o Sharp para padronizar dimensões, gerar a miniatura em `public/images/thumb`, aplicar uma marca d’água e salvar a versão final em `public/images`. Depois disso, remove o arquivo temporário.
- **Entrega de arquivos**: como `public/` é servido estaticamente, as URLs publicadas pelo serviço (`${BASE_URL}/images/...`) ficam imediatamente acessíveis. O campo `BASE_URL` do `.env` é usado para montar links absolutos na resposta da API, permitindo que clientes consumam as imagens sem conhecer a topologia interna.

## Rodando o Projeto Localmente

### Pré-requisitos

1. **Node.js 18+** (o Sharp e o watch com `tsx` exigem recursos recentes do runtime).
2. **npm 9/10** (instalado junto com o Node).
3. **Git** para clonar o repositório.
4. **PostgreSQL 14+** com permissão para criar o banco `gallerymanager`.
5. (Opcional) **Prisma CLI** - é instalada automaticamente, mas você precisa do `npx`.

### Instalação

1. Clone e acesse o projeto:
   ```bash
   git clone https://github.com/pierrepaulo/gallery-manager.git
   cd fitness-galery
   ```
2. Crie o arquivo `.env` na raiz com as variáveis necessárias (ajuste credenciais/URLs conforme o seu ambiente):
   ```ini
   PORT=3000
   DATABASE_URL="postgresql://postgres:1234@localhost:5432/gallerymanager?schema=public"
   BASE_URL="http://localhost:3000"
   ```
3. Instale as dependências JavaScript:
   ```bash
   npm install
   ```
4. Suba o banco e gere os artefatos Prisma (cria tabelas `Gallery` e `Photo`, além do client TypeScript):
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```
   > Caso execute em produção/CI, use `npx prisma migrate deploy`.

### Execução

1. Garanta que os diretórios `public/images`, `public/images/thumb` e `tmp` existem com permissão de escrita (o repositório já os inclui, mas crie-os se foram excluídos).
2. Inicie o servidor em modo desenvolvimento:
   ```bash
   npm run dev
   ```
3. A API ficará disponível em `http://localhost:3000` (ou na porta definida em `PORT`). Teste com:
   ```bash
   curl http://localhost:3000/ping
   ```
4. Para enviar fotos, faça um `POST /upload` multipart (`photo` + `gallery=<id>`). As imagens processadas ficarão em `public/images` e `public/images/thumb`, e os metadados serão persistidos no PostgreSQL.
