export const DEAL_STAGES = [
  { id: "lead", label: "Lead Interessado" },
  { id: "reuniao", label: "Agendamento/Reunião" },
  { id: "proposta", label: "Proposta Comercial" },
  { id: "followup", label: "Follow-up" },
  { id: "ganho", label: "Ganho" },
  { id: "lost", label: "Lost" },
] as const;

export type DealStage = (typeof DEAL_STAGES)[number]["id"];

export const INVOICE_STAGES = [
  { id: "pendente", label: "Pendente de Faturamento" },
  { id: "aguardando", label: "Aguardando Pagamento" },
  { id: "pago", label: "Pago" },
] as const;

export type InvoiceStage = (typeof INVOICE_STAGES)[number]["id"];

export interface Deal {
  id: string;
  title: string;
  company: string;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  value: number;
  stage: DealStage;
  next_follow_up: string | null; // YYYY-MM-DD
  notes: string | null;
  client_id: number | null;
  owner_email: string | null;
  created_at: string;
  updated_at: string;
  won_at: string | null;
}

export interface Client {
  id: number; // ID sequencial atribuído automaticamente no Ganho
  deal_id: string | null;
  razao_social: string;
  nome_fantasia: string | null;
  cnpj: string | null;
  endereco: string | null;
  numero: string | null;
  complemento: string | null;
  telefone: string | null;
  email_cobranca: string | null;
  prazo_pagamento: number | null; // dias
  created_at: string;
}

export interface Invoice {
  id: string;
  client_id: number;
  deal_id: string | null;
  description: string;
  amount: number;
  status: InvoiceStage;
  issue_date: string | null;
  due_date: string | null;
  paid_at: string | null;
  created_at: string;
}

export type DealInput = Pick<
  Deal,
  "title" | "company" | "contact_name" | "contact_email" | "contact_phone" | "value" | "next_follow_up" | "notes"
> & { stage?: DealStage };

export type ClientInput = Omit<Client, "id" | "deal_id" | "created_at">;

export type InvoiceInput = Pick<Invoice, "client_id" | "description" | "amount" | "issue_date" | "due_date"> & {
  status?: InvoiceStage;
};

export function stageLabel(id: DealStage): string {
  return DEAL_STAGES.find((s) => s.id === id)?.label ?? id;
}

export function invoiceStageLabel(id: InvoiceStage): string {
  return INVOICE_STAGES.find((s) => s.id === id)?.label ?? id;
}
