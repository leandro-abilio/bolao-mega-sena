# Plano do projeto — Bolão Mega Sena

## 1. Problema

Organizar um bolão manualmente (planilha + WhatsApp + comprovantes soltos) gera:

- falta de controle de quem pagou, quem só enviou comprovante e quem desistiu;
- dificuldade de visualizar as dezenas mais escolhidas pelo grupo;
- conferência manual e sem histórico dos comprovantes PIX;
- pouca transparência para os participantes.

## 2. Solução

Uma aplicação web onde:

1. o participante se inscreve com nome completo e escolhe suas dezenas;
2. o admin vê o ranking das dezenas mais escolhidas;
3. o participante paga via PIX (QR Code do admin) e envia o comprovante;
4. o admin confere o comprovante e confirma ou rejeita o pagamento;
5. o participante acompanha o status por um link privado.

## 3. Decisões fechadas

| Tema | Decisão |
|---|---|
| Stack | Next.js 16 + TypeScript (App Router), Tailwind 4 + shadcn/ui (a partir da F2) |
| Banco | Prisma 7 + SQLite local (PostgreSQL em produção) |
| Dezenas | O participante vota; o **admin** decide as apostas oficiais no painel |
| Limite de dezenas | Configurável por bolão: padrão 15, máximo 20 (regra da Mega Sena) |
| Escopo | **Um bolão ativo por vez** (histórico arquivado, sem complicar o MVP) |
| Execução | Local primeiro; deploy depois |
| Login | Apenas o admin. Participante usa nome + link com token |
| Pagamento | PIX estático (QR/chave do admin) + comprovante + conferência manual |

## 4. Escopo do MVP

- [ ] Login do admin.
- [ ] Criar/editar/configurar o bolão: título, concurso, data do sorteio, valor da cota, limite de participantes, mínimo/máximo de dezenas, chave PIX, QR Code e regras.
- [ ] Abrir e fechar as inscrições.
- [ ] Formulário público: nome completo, contato opcional, 1 a N dezenas únicas (1–60) e consentimento LGPD.
- [ ] Painel do admin com contagem, ranking e mapa de calor das dezenas.
- [ ] Página de pagamento com QR Code PIX, código copia-e-cola e upload de comprovante.
- [ ] Lista de inscrições com filtro por status e pré-visualização do comprovante.
- [ ] Aprovar/rejeitar pagamento com motivo; reenvio de comprovante pelo participante.
- [ ] Página de acompanhamento do participante via token.
- [ ] Registro das apostas oficiais montadas pelo admin.
- [ ] Exportação CSV das inscrições confirmadas.

## 5. Fora do MVP (backlog)

- Conciliação automática de PIX ou gateway de pagamento.
- Código PIX individual por inscrição (valor + identificador).
- Divisão de prêmios entre participantes.
- Notificações por e-mail/WhatsApp.
- Integração com o resultado oficial da Caixa.
- Múltiplos admins, múltiplos bolões simultâneos.
- App mobile.

## 6. Arquitetura

```
projeto_bolao_mega_sena/
  app/
    (public)/            # páginas do participante
    admin/               # páginas protegidas do admin
    api/                 # upload, download de comprovante, etc.
  components/            # UI compartilhada
  lib/                   # validações, dinheiro, tokens, sessão
  server/                # acesso ao banco e storage
  prisma/
    schema.prisma
    migrations/
  uploads/               # storage local em dev (fora de public/)
  tests/
  PLANO.md
```

- **Validação**: Zod em todas as entradas (formulário e server actions).
- **Sessão do admin**: cookie HttpOnly + hash de senha com Argon2.
- **Upload**: arquivo em storage privado; download apenas por rota autenticada ou URL assinada.
- **Dinheiro**: sempre em centavos (inteiro), nunca `float`.
- **IDs públicos**: token aleatório (ex.: nanoid), nunca ID sequencial.

## 7. Modelo de dados inicial

### `admin_users`
`id`, `name`, `email` (único), `password_hash`, `created_at`

### `pools`
`id`, `title`, `contest_number`, `draw_date`, `share_price_cents`, `max_participants`,
`min_numbers`, `max_numbers`, `pix_key`, `pix_qr_path`, `pix_copy_paste`, `rules`,
`status` (`DRAFT` | `OPEN` | `CLOSED` | `FINISHED`), `official_draw_numbers`, timestamps.

> Regra: no máximo um bolão com status `OPEN` (validada na aplicação).

### `entries`
`id`, `pool_id`, `full_name`, `contact`, `access_token` (único), `status`
(`PENDING_PAYMENT` | `RECEIPT_SUBMITTED` | `CONFIRMED` | `REJECTED` | `CANCELLED`),
`created_at`, `reviewed_at`, `reviewed_by`, `rejection_reason`.

### `entry_numbers`
`entry_id`, `number` (PK composta) — 1 a 60.

### `receipts`
`id`, `entry_id`, `file_path`, `mime_type`, `size_bytes`, `uploaded_at`.

### `official_bets`
`id`, `pool_id`, `label`, `price_cents`, `created_at`.

### `official_bet_numbers`
`bet_id`, `number` (PK composta).

### `audit_logs`
`id`, `admin_id`, `entity`, `entity_id`, `action`, `details` (JSON), `created_at`.

## 8. Telas

### Público
- `/` — bolão aberto, regras e botão de inscrição.
- `/b/[slug]` — formulário: nome, contato, grade de 60 dezenas, consentimento.
- `/b/[slug]/pagar/[token]` — valor, QR Code PIX, copia-e-cola e upload.
- `/b/[slug]/acompanhar/[token]` — dezenas escolhidas, status e reenvio.

### Admin
- `/admin/login`
- `/admin` — visão geral do bolão ativo.
- `/admin/bolao` — configuração e abrir/fechar inscrições.
- `/admin/participantes` — lista, filtros, comprovantes, aprovar/rejeitar.
- `/admin/dezenas` — ranking, mapa de calor (filtro: todos ou só confirmados) e CSV.
- `/admin/apostas` — registro das apostas oficiais.

## 9. Regras de negócio

1. Nome completo obrigatório (mínimo de caracteres, normalizado).
2. Dezenas únicas, entre 1 e 60, respeitando mínimo/máximo do bolão.
3. Inscrição apenas com o bolão `OPEN` e dentro do prazo/limite.
4. Uma inscrição por participante no MVP (múltiplas cotas fica para depois).
5. O participante só envia comprovante após concluir a inscrição, com o token correto.
6. O admin só acessa comprovantes e dados pessoais após login.
7. Aprovar/rejeitar exige registro em `audit_logs`.
8. Rejeição exige motivo e permite reenvio.
9. O painel de dezenas mostra contagem; o padrão é considerar **somente confirmados**, com opção de ver todos.
10. O admin só monta apostas oficiais após fechar o bolão.

## 10. Segurança e LGPD

- Rate limit e honeypot/Turnstile no formulário público.
- Upload: limite de tamanho, tipos permitidos (JPG/PNG/PDF), validação de magic bytes, nome UUID.
- Comprovantes nunca em pasta pública; acesso via rota autenticada/URL assinada.
- Nenhum nome de participante em página pública.
- Consentimento explícito e política de retenção (ex.: apagar comprovantes após X meses).
- Backup do banco e dos arquivos.
- Evitar exposição de chave PIX além do necessário.

## 11. Fases e entregáveis

| Fase | Entregável |
|---|---|
| F0 | Plano consolidado e decisões fechadas |
| F1 | Projeto Next.js criado, Prisma configurado, schema inicial migrado |
| F2 | Login do admin + configuração do bolão |
| F3 | Inscrição pública + grade de dezenas + painel agregado |
| F4 | Página PIX + upload + conferência manual |
| F5 | Acompanhamento do participante, apostas oficiais, CSV |
| F6 | Testes, seed de exemplo, README e revisão |

## 12. Critérios de aceite

- Inscrição válida aparece no painel com as dezenas corretas.
- Entradas inválidas (0 ou > máximo de dezenas, duplicadas, fora de 1–60) são bloqueadas no servidor.
- Comprovante só é visível para o admin e para o dono via token.
- Um token de outra inscrição não dá acesso (testar troca e força bruta).
- Aprovação/rejeição refletem na página do participante.
- Contagem do mapa de calor confere com as inscrições filtradas.
- Valor exibido é sempre calculado no servidor.

## 13. Pontos ainda em aberto

- Mínimo de dezenas por inscrição (sugestão: 6, o mínimo de uma aposta) ou livre (1)?
- Participante pode comprar mais de uma cota no MVP?
- O valor da cota é único para todos ou varia por quantidade de dezenas escolhidas?
- Prazo final: data do sorteio, data/hora definida pelo admin, ou enquanto houver vagas?

## 14. Próximo passo

F2: autenticação do admin, proteção das rotas `/admin/*` e configuração do bolão. A fundação (Next.js, Prisma, schema, migração, seed e página inicial) já está concluída.
