// Regras e limites do domínio do bolão.

export const MEGA_SENA = {
  minNumber: 1,
  maxNumber: 60,
  minBet: 6,
  maxBet: 20,
} as const;

export const POOL_STATUS = {
  DRAFT: "DRAFT",
  OPEN: "OPEN",
  CLOSED: "CLOSED",
  FINISHED: "FINISHED",
} as const;

export type PoolStatus = (typeof POOL_STATUS)[keyof typeof POOL_STATUS];

export const POOL_STATUS_LABELS: Record<PoolStatus, string> = {
  DRAFT: "Rascunho",
  OPEN: "Inscrições abertas",
  CLOSED: "Inscrições encerradas",
  FINISHED: "Finalizado",
};

export const ENTRY_STATUS = {
  PENDING_PAYMENT: "PENDING_PAYMENT",
  RECEIPT_SUBMITTED: "RECEIPT_SUBMITTED",
  CONFIRMED: "CONFIRMED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
} as const;

export type EntryStatus =
  (typeof ENTRY_STATUS)[keyof typeof ENTRY_STATUS];

export const ENTRY_STATUS_LABELS: Record<EntryStatus, string> = {
  PENDING_PAYMENT: "Aguardando pagamento",
  RECEIPT_SUBMITTED: "Comprovante enviado",
  CONFIRMED: "Pagamento confirmado",
  REJECTED: "Comprovante rejeitado",
  CANCELLED: "Cancelado",
};
