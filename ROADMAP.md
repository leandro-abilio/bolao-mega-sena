# ROADMAP — Bolão Mega Sena

> Documento vivo: registra o que já foi feito, o que está em andamento e o que falta.
> Detalhes técnicos e regras ficam no [PLANO.md](./PLANO.md).

## Legenda

- `[x]` concluído
- `[ ]` pendente
- `🚧` em andamento
- `🧊` backlog / fora do MVP

## Status atual

| Fase | Status | Entrega |
|---|---|---|
| F0 — Planejamento | ✅ Concluída | Problema, escopo, stack, modelo de dados e decisões |
| F1 — Fundação | ✅ Concluída | Next.js, Tailwind, Prisma, schema, migração e seed |
| F2 — Admin e bolão | ✅ Concluída | Login do admin, proteção de rotas e configuração do bolão |
| F3 — Inscrição e dezenas | ✅ Concluída | Formulário público e painel agregado |
| F4 — Pagamento | ✅ Concluída | PIX, upload e conferência manual |
| F5 — Fechamento | ⬜ Próxima | Acompanhamento, apostas oficiais e CSV |
| F6 — Qualidade | ⬜ Pendente | Testes, seed, README e revisão |
| F7 — Deploy | 🧊 Backlog | Publicação em produção |

## Histórico do projeto

### 2026-12-11

**Planejamento**

- Levantamento do problema: controle manual de inscrições, dezenas e comprovantes PIX.
- Definição do escopo do MVP e do que fica fora dele.
- Escolha da stack: Next.js + TypeScript, Tailwind/shadcn, Prisma.
- Decisão: participantes **votam** nas dezenas; o **admin** define as apostas oficiais.
- Decisão: **um bolão ativo por vez** (histórico arquivado).
- Decisão: login apenas do admin; participante usa link privado com token.
- Decisão: PIX estático + envio de comprovante + conferência manual.
- Limite de dezenas: configurável, padrão 15, máximo 20.
- Criado o `PLANO.md` com arquitetura, modelo de dados, telas, regras e critérios de aceite.
- Criado este `ROADMAP.md`.

**F1 — Fundação concluída**

- Node.js 26 e Git instalados via winget.
- Projeto Next.js 16.5.1 + TypeScript + Tailwind CSS 4 criado.
- Prisma 7.10.1 configurado com SQLite local e driver adapter `better-sqlite3`.
- Schema inicial escrito e migração `init` aplicada.
- Seed com admin (`admin@bolao.local` / `admin123`) e bolão de exemplo funcionando.
- Página inicial pública e `README.md` escritos.
- `npm run build` e `npm run lint` passando.
- Repositório git inicializado e commit inicial registrado.

**F2 — Admin e bolão concluída**

- Sessão do admin com cookie HttpOnly assinado por HMAC e senha com bcrypt.
- Login e logout implementados; rotas `/admin/*` protegidas no layout e nas server actions.
- Leitura da sessão com `use cache: private` (exigência do Cache Components do Next 16).
- Dashboard com resumo do bolão: inscritos, pagos, comprovantes para conferir e aguardando PIX.
- Página `/admin/bolao` para configurar título, concurso, data, cota, limites de dezenas, PIX e regras.
- Abrir e fechar inscrições pelo painel.
- Componentes próprios de UI com Tailwind (`Button`, `Input`, `Textarea`, `Field`); shadcn/ui não foi adotado.
- Fluxo validado manualmente no navegador: login, edição do bolão, logout e redirecionamento.
- `npm run build` e `npm run lint` passando.

**F3 — Inscrição e dezenas concluída**

- Formulário público em `/inscricao` com grade de 60 dezenas, contador, limite configurável e consentimento LGPD.
- Server action valida nome, dezenas únicas (1–60), mínimo/máximo do bolão, prazo, status e limite de participantes.
- Inscrição criada com token privado (`accessToken`) e redirecionamento para `/inscricao/[token]`.
- Página do participante com dezenas escolhidas, status e dados PIX cadastrados pelo admin.
- Painel `/admin/dezenas` com mapa de calor, Top 10 e filtro todos × confirmados.
- Teste manual: inscrição enviada, token gerado, painel contabilizando as 6 dezenas e filtro de confirmados funcionando.
- `npm run build` e `npm run lint` passando.

**F4 — Pagamento e comprovante concluída**

- Upload do QR Code PIX pelo admin, exibido ao participante junto com chave e copia-e-cola.
- Upload de comprovante pelo participante (JPG/PNG/PDF, até 5 MB) com validação de magic bytes e armazenamento privado em `uploads/`.
- Página do participante mostra valor da cota, QR, status, histórico de envios e motivo de rejeição.
- Lista de participantes no admin com filtros por status e detalhe com prévia dos comprovantes.
- Aprovação/rejeição manual com motivo, registro em `audit_logs` e atualização do status.
- Rotas privadas para servir o QR e os comprovantes; o comprovante exige sessão do admin (testado 401 sem cookie).
- Testes via HTTP: QR 200, comprovante 401/200 conforme sessão, páginas pública e do admin renderizando os dados.
- Teste da camada de storage: salvar/ler PNG, rejeitar formato inválido e bloquear path traversal.
- `npm run build` e `npm run lint` passando.

## Fases

### F0 — Planejamento ✅

- [x] Definir problema e público.
- [x] Definir escopo do MVP.
- [x] Escolher stack.
- [x] Definir papel das dezenas.
- [x] Definir modelo de dados inicial.
- [x] Definir telas e fluxos.
- [x] Definir regras de segurança/LGPD.
- [x] Criar `PLANO.md`.
- [x] Criar `ROADMAP.md`.

### F1 — Fundação ✅

- [x] Criar projeto Next.js + TypeScript (Next 16.5.1).
- [x] Configurar Tailwind CSS 4 (via Turbopack).
- [x] Configurar ESLint. Prettier adiado.
- [x] Configurar SQLite local e `.env.example` (PostgreSQL fica para o deploy).
- [x] Inicializar Prisma 7 e escrever o schema inicial.
- [x] Rodar a primeira migração.
- [x] Criar seed com admin e bolão de exemplo.
- [x] Estrutura base de pastas (`app`, `lib`, `server`, `prisma`, `uploads`).
- [x] Layout base + página inicial pública.
- [x] `README.md` com instruções de execução.

**Pronto quando:** a aplicação builda e o banco responde com o schema migrado. ✅

### F2 — Admin e bolão ✅

- [x] Autenticação do admin (sessão + hash de senha).
- [x] Proteção das rotas `/admin/*` e das server actions.
- [x] Formulário de configuração do bolão (título, concurso, data, valor, limites, PIX, regras).
- [x] Abrir e fechar inscrições.
- [x] Logout.
- [ ] Troca de senha pelo painel.
- [x] Componentes de UI base (Button, Input, Textarea, Field) — shadcn/ui não adotado.

**Pronto quando:** o admin entra, configura o bolão e abre as inscrições. ✅

### F3 — Inscrição e dezenas ✅

- [x] Formulário público com nome completo e contato opcional.
- [x] Grade de 60 dezenas com limite configurável e contador.
- [x] Validação no servidor (Zod): nome, dezenas únicas, faixa 1–60, mínimo/máximo, prazo e limite.
- [x] Consentimento LGPD (registrado em `consentAt`).
- [x] Criação da inscrição + token de acesso.
- [x] Página de sucesso/pagamento após envio.
- [x] Painel do admin: total de inscritos, ranking e mapa de calor.
- [x] Filtro do painel: todos × somente confirmados.

**Pronto quando:** uma inscrição válida aparece no painel com as dezenas corretas e entradas inválidas são bloqueadas. ✅

### F4 — Pagamento e comprovante ✅

- [x] Página PIX com valor calculado no servidor, QR Code e copia-e-cola.
- [x] Upload do QR Code PIX pelo admin.
- [x] Upload de comprovante (JPG/PNG/PDF, limite de tamanho, magic bytes).
- [x] Armazenamento privado fora de `public/`.
- [x] Download/preview autenticado do comprovante.
- [x] Lista de inscrições no admin com filtros por status.
- [x] Aprovar/rejeitar com motivo e registro em `audit_logs`.
- [x] Reenvio após rejeição.
- [x] Página de acompanhamento do participante via token.

**Pronto quando:** o participante envia, o admin confere, aprova/rejeita e o status aparece para o participante. ✅

### F5 — Fechamento e resultados

- [ ] Fechamento do bolão.
- [ ] Registro das apostas oficiais pelo admin.
- [ ] Exportação CSV das inscrições confirmadas.
- [ ] Visão consolidada do bolão (arrecadado, confirmados, pendentes).
- [ ] (Opcional) Registro do resultado oficial e conferência de acertos.
- [ ] Arquivamento do bolão encerrado.

**Pronto quando:** o admin encerra o bolão, registra as apostas e exporta a lista final.

### F6 — Qualidade e documentação

- [ ] Testes unitários das validações e regras de status.
- [ ] Teste de integração do fluxo inscrição → upload → aprovação.
- [ ] Teste E2E do caminho feliz (Playwright).
- [ ] Testes de acesso indevido por token (troca e força bruta).
- [ ] Rate limit e honeypot/Turnstile no formulário público.
- [ ] Seed completo para demonstração.
- [ ] README com screenshots e fluxo de uso.
- [ ] Revisão final de UX e mensagens de erro.

**Pronto quando:** os testes passam e o projeto pode ser clonado e rodado seguindo o README.

### F7 — Deploy (backlog)

- [ ] Escolher destino (Vercel + Supabase ou VPS com Docker).
- [ ] Banco de produção e storage privado.
- [ ] Variáveis de ambiente e segredos.
- [ ] Backup e retenção de comprovantes.
- [ ] Domínio e HTTPS.
- [ ] Monitoramento básico de erros.

## Backlog pós-MVP

- `🧊` Conciliação automática de PIX / gateway.
- `🧊` Código PIX individual por inscrição com valor e identificador.
- `🧊` Múltiplas cotas por participante.
- `🧊` Divisão de prêmios entre participantes.
- `🧊` Notificações por e-mail/WhatsApp.
- `🧊` Integração com resultados oficiais.
- `🧊` Múltiplos admins e permissões.
- `🧊` Múltiplos bolões simultâneos.
- `🧊` App mobile / PWA.
- `🧊` Relatórios e gráficos históricos.

## Decisões registradas

| Data | Decisão |
|---|---|
| 2026-12-11 | Stack: Next.js 16 + TypeScript, Tailwind 4, Prisma 7 |
| 2026-12-11 | Participante vota nas dezenas; admin define as apostas oficiais |
| 2026-12-11 | Um bolão ativo por vez |
| 2026-12-11 | Login apenas do admin; participante acessa por token |
| 2026-12-11 | PIX estático + comprovante + conferência manual |
| 2026-12-11 | Limite de dezenas configurável (padrão 15, máximo 20) |
| 2026-12-11 | Desenvolvimento local primeiro |
| 2026-12-11 | SQLite local no desenvolvimento; PostgreSQL em produção |
| 2026-12-11 | Prisma 7 com driver adapter `better-sqlite3` |
| 2026-12-11 | Sessão do admin em cookie HttpOnly assinado (HMAC) + bcrypt |
| 2026-12-11 | UI própria com Tailwind em vez de shadcn/ui |

## Pontos em aberto

- [ ] Mínimo de dezenas por inscrição: 6 (mínimo de uma aposta) ou livre a partir de 1?
- [ ] Participante pode comprar mais de uma cota no MVP?
- [ ] Valor da cota é fixo ou varia conforme a quantidade de dezenas?
- [ ] Critério de encerramento: data do sorteio, data/hora definida pelo admin ou vagas esgotadas?
- [ ] O sistema deve conferir o resultado oficial da Mega Sena ou só registrar as apostas?

## Próxima tarefa

**F5:** fechamento do bolão, registro das apostas oficiais, visão consolidada e exportação CSV.
