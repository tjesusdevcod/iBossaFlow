import { describe, expect, it } from "vitest";
import { formatBRL, formatClientId, formatDate } from "@/lib/format";
import { conversionRate, invoiceTotals, monthlyBilling, overdueInvoices, salesFunnel } from "@/lib/metrics";
import { isClientComplete } from "@/lib/clients";
import type { Client, Deal, DealStage, Invoice } from "@/lib/types";

function deal(stage: DealStage, value = 1000): Deal {
  return {
    id: Math.random().toString(),
    title: "t",
    company: "c",
    contact_name: null,
    contact_email: null,
    contact_phone: null,
    value,
    stage,
    next_follow_up: null,
    notes: null,
    client_id: null,
    owner_email: null,
    created_at: "",
    updated_at: "",
    won_at: null,
  };
}

function invoice(p: Partial<Invoice>): Invoice {
  return {
    id: Math.random().toString(),
    client_id: 1,
    deal_id: null,
    description: "",
    amount: 100,
    status: "pendente",
    issue_date: null,
    due_date: null,
    paid_at: null,
    created_at: "",
    ...p,
  };
}

describe("funil de vendas", () => {
  const deals = [deal("lead"), deal("lead"), deal("reuniao"), deal("proposta"), deal("ganho", 5000), deal("lost")];
  it("acumula as fases avançadas nas anteriores", () => {
    const f = Object.fromEntries(salesFunnel(deals).map((r) => [r.stage, r.count]));
    expect(f).toEqual({ lead: 5, reuniao: 3, proposta: 2, followup: 1, ganho: 1, lost: 1 });
  });
  it("soma valores do ganho", () => {
    expect(salesFunnel(deals).find((r) => r.stage === "ganho")!.value).toBe(5000);
  });
  it("taxa de conversão = ganhos / (ganhos + lost)", () => {
    expect(conversionRate(deals)).toBe(0.5);
    expect(conversionRate([])).toBe(0);
  });
});

describe("faturamento", () => {
  const invoices = [
    invoice({ status: "pago", amount: 300, issue_date: "2026-10-10", paid_at: "2026-11-05" }),
    invoice({ status: "aguardando", amount: 200, issue_date: "2026-12-01", due_date: "2026-12-03" }),
    invoice({ status: "pendente", amount: 50 }),
    invoice({ status: "pago", amount: 999, issue_date: "2025-01-01", paid_at: "2025-02-01" }),
  ];
  it("agrupa faturado e recebido por mês", () => {
    const rows = monthlyBilling(invoices, "2026-12-04", 3);
    expect(rows.map((r) => r.month)).toEqual(["2026-10", "2026-11", "2026-12"]);
    expect(rows[0]).toMatchObject({ label: "out/26", faturado: 300, recebido: 0 });
    expect(rows[1]).toMatchObject({ faturado: 0, recebido: 300 });
    expect(rows[2]).toMatchObject({ faturado: 200, recebido: 0 });
  });
  it("vira o ano corretamente", () => {
    const rows = monthlyBilling([], "2027-01-15", 3);
    expect(rows.map((r) => r.label)).toEqual(["nov/26", "dez/26", "jan/27"]);
  });
  it("totais por fase", () => {
    expect(invoiceTotals(invoices)).toEqual({ pendente: 50, aguardando: 200, pago: 1299 });
  });
  it("vencidos são os aguardando com vencimento passado", () => {
    expect(overdueInvoices(invoices, "2026-12-04")).toHaveLength(1);
    expect(overdueInvoices(invoices, "2026-12-03")).toHaveLength(0);
  });
});

describe("formatação e cadastro", () => {
  it("formata ID, data e moeda", () => {
    expect(formatClientId(7)).toBe("BF-0007");
    expect(formatClientId(null)).toBe("—");
    expect(formatDate("2026-12-04")).toBe("04/12/2026");
    expect(formatBRL(1234.5).replace(/\s/g, " ")).toBe("R$ 1.234,50");
  });
  it("cadastro completo exige os campos da especificação", () => {
    const c: Client = {
      id: 1,
      deal_id: null,
      razao_social: "A",
      nome_fantasia: "B",
      cnpj: null,
      endereco: "Rua",
      numero: "1",
      complemento: null,
      telefone: "1",
      email_cobranca: "a@b.c",
      prazo_pagamento: 0,
      created_at: "",
    };
    expect(isClientComplete(c)).toBe(true);
    expect(isClientComplete({ ...c, email_cobranca: null })).toBe(false);
  });
});
