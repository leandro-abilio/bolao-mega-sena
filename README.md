# Bolão da Mega Sena

Sistema web para organizar um bolão da Mega Sena: inscrição dos participantes,
escolha das dezenas, cobrança via PIX com envio de comprovante e painel do admin
para conferência manual.

## Stack

- [Next.js 16](https://nextjs.org) + TypeScript (App Router)
- Tailwind CSS 4
- Prisma 7 + SQLite (Postgres em produção, quando necessário)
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

# 3. Crie o banco e aplique as migrações
npm run db:migrate

# 4. Popule com o admin e um bolão de exemplo
npm run db:seed

# 5. Suba o servidor de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Admin de exemplo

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
components/          Componentes de UI compartilhados
lib/                 Constantes, dinheiro, utilitários e cliente Prisma gerado
server/              Acesso ao banco e storage (código server-only)
prisma/              Schema, migrações e seed
uploads/             Comprovantes em desenvolvimento (não versionado)
```

## Documentação do projeto

- [PLANO.md](./PLANO.md) — escopo, regras de negócio, modelo de dados e critérios de aceite.
- [ROADMAP.md](./ROADMAP.md) — histórico do projeto, fases concluídas e o que falta.

## Decisões importantes

- O participante **vota** nas dezenas; o admin define as apostas oficiais.
- Um bolão ativo por vez no MVP.
- Participante não tem login: acessa a inscrição por um link com token.
- PIX estático + comprovante + conferência manual do admin.
