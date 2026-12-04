import type {
  Client,
  ClientInput,
  Deal,
  DealInput,
  DealStage,
  Invoice,
  InvoiceInput,
  InvoiceStage,
} from "../types";

export interface Repo {
  listDeals(): Promise<Deal[]>;
  createDeal(input: DealInput): Promise<Deal>;
  updateDeal(id: string, input: Partial<DealInput>): Promise<Deal>;
  moveDeal(id: string, stage: DealStage): Promise<Deal>;
  deleteDeal(id: string): Promise<void>;

  listClients(): Promise<Client[]>;
  updateClient(id: number, input: Partial<ClientInput>): Promise<Client>;

  listInvoices(): Promise<Invoice[]>;
  createInvoice(input: InvoiceInput): Promise<Invoice>;
  updateInvoice(id: string, input: Partial<Invoice>): Promise<Invoice>;
  deleteInvoice(id: string): Promise<void>;
}

export interface InvoiceMoveContext {
  today: string;
  prazoPagamento: number | null;
}

/** Datas que mudam quando um faturamento troca de fase. */
export function invoiceMovePatch(inv: Invoice, to: InvoiceStage, ctx: InvoiceMoveContext): Partial<Invoice> {
  const patch: Partial<Invoice> = { status: to };
  if (to === "pendente") {
    patch.paid_at = null;
  }
  if (to === "aguardando" || to === "pago") {
    const issue = inv.issue_date ?? ctx.today;
    patch.issue_date = issue;
    if (!inv.due_date) {
      const d = new Date(`${issue}T12:00:00Z`);
      d.setUTCDate(d.getUTCDate() + (ctx.prazoPagamento ?? 30));
      patch.due_date = d.toISOString().slice(0, 10);
    }
  }
  if (to === "aguardando") patch.paid_at = null;
  if (to === "pago") patch.paid_at = inv.paid_at ?? ctx.today;
  return patch;
}
