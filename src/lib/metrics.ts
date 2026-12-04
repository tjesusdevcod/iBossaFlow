import { DEAL_STAGES, INVOICE_STAGES, type Deal, type Invoice } from "./types";

export interface FunnelRow {
  stage: string;
  label: string;
  count: number;
  value: number;
}

/**
 * Funil de vendas: quantos negócios passaram por cada fase.
 * Um negócio numa fase avançada conta também nas fases anteriores
 * (ex.: Ganho conta em Lead, Reunião, Proposta e Follow-up).
 * Lost entra separado, sem acumular.
 */
export function salesFunnel(deals: Deal[]): FunnelRow[] {
  const order = DEAL_STAGES.filter((s) => s.id !== "lost").map((s) => s.id);
  return DEAL_STAGES.map((s) => {
    let matching: Deal[];
    if (s.id === "lost") {
      matching = deals.filter((d) => d.stage === "lost");
    } else {
      const idx = order.indexOf(s.id);
      matching = deals.filter((d) => d.stage !== "lost" && order.indexOf(d.stage) >= idx);
    }
    return {
      stage: s.id,
      label: s.label,
      count: matching.length,
      value: matching.reduce((sum, d) => sum + Number(d.value || 0), 0),
    };
  });
}

export function pipelineByStage(deals: Deal[]): FunnelRow[] {
  return DEAL_STAGES.map((s) => {
    const matching = deals.filter((d) => d.stage === s.id);
    return {
      stage: s.id,
      label: s.label,
      count: matching.length,
      value: matching.reduce((sum, d) => sum + Number(d.value || 0), 0),
    };
  });
}

export function conversionRate(deals: Deal[]): number {
  const won = deals.filter((d) => d.stage === "ganho").length;
  const lost = deals.filter((d) => d.stage === "lost").length;
  if (won + lost === 0) return 0;
  return won / (won + lost);
}

export interface MonthlyBilling {
  month: string; // YYYY-MM
  label: string; // ex.: "dez/26"
  faturado: number;
  recebido: number;
}

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function monthKey(date: string): string {
  return date.slice(0, 7);
}

function monthLabel(key: string): string {
  const [y, m] = key.split("-");
  return `${MONTHS[Number(m) - 1]}/${y.slice(2)}`;
}

/** Faturamento (emitido) e recebimento (pago) por mês, nos últimos `months` meses até `ref`. */
export function monthlyBilling(invoices: Invoice[], ref: string, months = 6): MonthlyBilling[] {
  const [ry, rm] = ref.slice(0, 7).split("-").map(Number);
  const keys: string[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(ry, rm - 1 - i, 1));
    keys.push(d.toISOString().slice(0, 7));
  }
  const rows = new Map(keys.map((k) => [k, { month: k, label: monthLabel(k), faturado: 0, recebido: 0 }]));
  for (const inv of invoices) {
    if (inv.status !== "pendente" && inv.issue_date) {
      const row = rows.get(monthKey(inv.issue_date));
      if (row) row.faturado += Number(inv.amount || 0);
    }
    if (inv.status === "pago" && inv.paid_at) {
      const row = rows.get(monthKey(inv.paid_at));
      if (row) row.recebido += Number(inv.amount || 0);
    }
  }
  return keys.map((k) => rows.get(k)!);
}

export function invoiceTotals(invoices: Invoice[]): Record<(typeof INVOICE_STAGES)[number]["id"], number> {
  const totals = { pendente: 0, aguardando: 0, pago: 0 };
  for (const inv of invoices) totals[inv.status] += Number(inv.amount || 0);
  return totals;
}

export function overdueInvoices(invoices: Invoice[], ref: string): Invoice[] {
  return invoices.filter((i) => i.status === "aguardando" && i.due_date != null && i.due_date < ref);
}
