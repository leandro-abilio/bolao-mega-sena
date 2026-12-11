# Bolão da Mega Sena

Sistema web para organizar um bolão da Mega Sena: inscrição dos participantes,
escolha das dezenas, cobrança via PIX com envio de comprovante e painel do admin
para conferência manual.

## Stack

- [Next.js 16](https://nextjs.org) + TypeScript (App Router)
- Tailwind CSS 4
- Prisma 7 + SQLite (PostgreSQL em produção, quando necessário)
- Zod, bcryptjs

## Requisitos

- Node.js 20+ (testado com Node 26)
- Git (opcional, para versionamento)

> No Windows, depois de instalar Node/Git, abra um novo terminal para o `PATH`
> ser atualizado.

## Como rodar

```bash
# 1. Instale as dependências
npm install

# 2. Crie o arquivo de ambiente
copy .env.example .env    # Windows (PowerShell)
# cp .env.example .env    # Linux/macOS

# 3. Gere um segredo para a sessão do admin e cole em SESSION_SECRET no .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 4. Crie o banco e aplique as migrações
npm run db:migrate

# 5. Popule com o admin e um bolão de exemplo
npm run db:seed

# 6. Suba o servidor de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Fluxo do participante

- `/inscricao` — escolher as dezenas e se inscrever (com o bolão aberto)
- `/inscricao/[token]` — link privado com dezenas, status e dados do PIX

## Área do admin

- `/admin/login` — entrar
- `/admin` — visão geral do bolão ativo
- `/admin/bolao` — configuração do bolão e abrir/fechar inscrições
- `/admin/dezenas` — mapa de calor, Top 10 e filtro por confirmados

O seed cria o admin:

- **E-mail:** `admin@bolao.local`
- **Senha:** `admin123`

Troque a senha antes de qualquer uso real.

## Scripts

| Script | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera o Prisma Client e faz o build de produção |
| `npm run start` | Roda o build de produção |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Cria/aplica migrações |
| `npm run db:seed` | Popula o banco com dados de exemplo |
| `npm run db:studio` | Abre o Prisma Studio |
| `npm run db:reset` | Apaga e recria o banco (cuidado) |

## Estrutura

```
app/                 Rotas e páginas (App Router)
  admin/             Login + painel protegido do admin
components/          Componentes de UI compartilhados
lib/                 Constantes, dinheiro, datas, utilitários e cliente Prisma gerado
server/              Acesso ao banco, sessão e server actions (código server-only)
prisma/              Schema, migrações e seed
prisma7.config.ts    Configuração do Prisma 7 (schema, migrations e seed)
uploads/             Comprovantes em desenvolvimento (não versionado)
```

## Documentação do projeto

- [PLANO.md](./PLANO.md) — escopo, regras de negócio, modelo de dados e critérios de aceite.
- [ROADMAP.md](./ROADMAP.md) — histórico do projeto, fases concluídas e o que falta.

## Decisões importantes

- O participante **vota** nas dezenas; o admin define as apostas oficiais.
- Um bolão ativo por vez no MVP.
- Inscrições aceitas enquanto o bolão estiver aberto e antes da data do sorteio.
- Participante não tem login: acessa a inscrição por um link com token.
- PIX estático + comprovante + conferência manual do admin.
- Sessão do admin em cookie HttpOnly assinado por HMAC; senha com bcrypt.
