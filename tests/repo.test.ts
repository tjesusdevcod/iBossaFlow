import { describe, expect, it } from "vitest";
import { demoSeed } from "@/lib/data/demoSeed";
import { createMemoryRepo, memoryStorage } from "@/lib/data/memoryRepo";
import { invoiceMovePatch } from "@/lib/data/repo";
import type { Invoice } from "@/lib/types";

function newRepo() {
  return createMemoryRepo(memoryStorage());
}

const base = {
  title: "Integração ERP",
  company: "Cliente Teste Ltda",
  contact_name: "Ana",
  contact_email: "ana@cliente.com.br",
  contact_phone: "(11) 99999-0000",
  value: 10000,
  next_follow_up: null,
  notes: null,
};

describe("pipe de vendas", () => {
  it("cria lead na primeira fase sem cliente", async () => {
    const repo = newRepo();
    const deal = await repo.createDeal(base);
    expect(deal.stage).toBe("lead");
    expect(deal.client_id).toBeNull();
    expect(await repo.listClients()).toHaveLength(0);
  });

  it("ao mover para Ganho cria cliente com ID sequencial e faturamento pendente", async () => {
    const repo = newRepo();
    const a = await repo.createDeal(base);
    const b = await repo.createDeal({ ...base, company: "Outra S.A.", value: 5000 });
    await repo.moveDeal(a.id, "proposta");
    const wonA = await repo.moveDeal(a.id, "ganho");
    const wonB = await repo.moveDeal(b.id, "ganho");
    expect(wonA.client_id).toBe(1);
    expect(wonB.client_id).toBe(2);
    expect(wonA.won_at).not.toBeNull();

    const clients = await repo.listClients();
    const clientA = clients.find((c) => c.id === 1)!;
    expect(clientA.razao_social).toBe("Cliente Teste Ltda");
    expect(clientA.email_cobranca).toBe("ana@cliente.com.br");
    expect(clientA.deal_id).toBe(a.id);

    const invoices = await repo.listInvoices();
    expect(invoices).toHaveLength(2);
    const invA = invoices.find((i) => i.client_id === 1)!;
    expect(invA.status).toBe("pendente");
    expect(invA.amount).toBe(10000);
  });

  it("não duplica cliente ao sair e voltar para Ganho", async () => {
    const repo = newRepo();
    const d = await repo.createDeal(base);
    await repo.moveDeal(d.id, "ganho");
    await repo.moveDeal(d.id, "followup");
    const again = await repo.moveDeal(d.id, "ganho");
    expect(again.client_id).toBe(1);
    expect(await repo.listClients()).toHaveLength(1);
    expect(await repo.listInvoices()).toHaveLength(1);
  });

  it("criar já em Ganho também gera cliente", async () => {
    const repo = newRepo();
    const d = await repo.createDeal({ ...base, stage: "ganho" });
    expect(d.client_id).toBe(1);
  });

  it("persiste no armazenamento", async () => {
    const storage = memoryStorage();
    const repo = createMemoryRepo(storage);
    await repo.createDeal(base);
    const reopened = createMemoryRepo(storage);
    expect(await reopened.listDeals()).toHaveLength(1);
  });

  it("dados de demonstração são consistentes", () => {
    const s = demoSeed();
    const won = s.deals.filter((d) => d.stage === "ganho");
    expect(s.clients).toHaveLength(won.length);
    expect(s.invoices).toHaveLength(won.length);
    expect(s.nextClientId).toBe(won.length + 1);
    expect(new Set(s.invoices.map((i) => i.status))).toEqual(new Set(["pendente", "aguardando", "pago"]));
  });
});

describe("financeiro: mudança de fase", () => {
  const inv: Invoice = {
    id: "1",
    client_id: 1,
    deal_id: null,
    description: "x",
    amount: 100,
    status: "pendente",
    issue_date: null,
    due_date: null,
    paid_at: null,
    created_at: "",
  };

  it("ao faturar define emissão e vencimento pelo prazo do cliente", () => {
    const p = invoiceMovePatch(inv, "aguardando", { today: "2026-12-04", prazoPagamento: 15 });
    expect(p).toMatchObject({ status: "aguardando", issue_date: "2026-12-04", due_date: "2026-12-19", paid_at: null });
  });

  it("usa 30 dias quando o cliente não tem prazo", () => {
    const p = invoiceMovePatch(inv, "aguardando", { today: "2026-12-04", prazoPagamento: null });
    expect(p.due_date).toBe("2027-01-03");
  });

  it("ao pagar registra a data e mantém vencimento existente", () => {
    const p = invoiceMovePatch(
      { ...inv, status: "aguardando", issue_date: "2026-11-01", due_date: "2026-12-01" },
      "pago",
      { today: "2026-12-04", prazoPagamento: 30 },
    );
    expect(p).toMatchObject({ status: "pago", paid_at: "2026-12-04", issue_date: "2026-11-01" });
    expect(p.due_date).toBeUndefined();
  });

  it("voltar de pago limpa a data de pagamento", () => {
    const p = invoiceMovePatch({ ...inv, status: "pago", paid_at: "2026-12-01" }, "aguardando", {
      today: "2026-12-04",
      prazoPagamento: 30,
    });
    expect(p.paid_at).toBeNull();
  });
});
