import type { Client, Deal, DealStage, Invoice } from "../types";
import type { MemoryState } from "./memoryRepo";

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

const SAMPLE: Array<[string, string, number, DealStage, string]> = [
  ["Automação contas a pagar", "Padaria Corcovado Ltda", 18000, "lead", "Marina"],
  ["Integração ERP Omie", "Ipanema Distribuidora S.A.", 32000, "lead", "Rafael"],
  ["Painel financeiro", "Garota Café Comércio Ltda", 12500, "reuniao", "Joana"],
  ["Conciliação bancária", "Tom Logística Ltda", 24000, "proposta", "Antônio"],
  ["Consultoria backoffice", "Desafinado Têxtil Ltda", 15000, "proposta", "Vinícius"],
  ["Integração SAP B1", "Wave Importações Ltda", 46000, "followup", "Elis"],
  ["Automação faturamento", "Chega de Saudade Alimentos", 28000, "ganho", "João"],
  ["Painéis de dados", "Samba de Uma Nota Só Ltda", 21000, "ganho", "Nara"],
  ["Integração Conta Azul", "Insensatez Serviços Ltda", 16000, "ganho", "Carlos"],
  ["Automação RH", "Meditação Engenharia", 9000, "lost", "Astrud"],
];

const INVOICE_PLAN: Array<Pick<Invoice, "status" | "issue_date" | "due_date" | "paid_at">> = [
  { status: "pago", issue_date: isoDaysAgo(70), due_date: isoDaysAgo(40), paid_at: isoDaysAgo(42) },
  { status: "aguardando", issue_date: isoDaysAgo(20), due_date: isoDaysAgo(-10), paid_at: null },
  { status: "pendente", issue_date: null, due_date: null, paid_at: null },
];

/** Dados de exemplo para o modo demonstração. */
export function demoSeed(): MemoryState {
  const now = new Date().toISOString();
  const deals: Deal[] = [];
  const clients: Client[] = [];
  const invoices: Invoice[] = [];
  let nextClientId = 1;

  SAMPLE.forEach(([title, company, value, stage, contact], i) => {
    const id = `demo-deal-${i + 1}`;
    const email = `${contact.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}@exemplo.com.br`;
    let clientId: number | null = null;
    if (stage === "ganho") {
      clientId = nextClientId++;
      clients.unshift({
        id: clientId,
        deal_id: id,
        razao_social: company,
        nome_fantasia: company.replace(/ (Ltda|S\.A\.)$/, ""),
        cnpj: null,
        endereco: "Av. Paulista",
        numero: String(1000 + i),
        complemento: null,
        telefone: "(11) 90000-0000",
        email_cobranca: `financeiro@${email.split("@")[1]}`,
        prazo_pagamento: 30,
        created_at: now,
      });
      const plan = INVOICE_PLAN[(clientId - 1) % INVOICE_PLAN.length];
      invoices.unshift({
        id: `demo-inv-${clientId}`,
        client_id: clientId,
        deal_id: id,
        description: title,
        amount: value,
        created_at: now,
        ...plan,
      });
    }
    deals.push({
      id,
      title,
      company,
      contact_name: contact,
      contact_email: email,
      contact_phone: "(11) 90000-0000",
      value,
      stage,
      next_follow_up: stage === "followup" || stage === "proposta" ? isoDaysAgo(-3) : null,
      notes: null,
      client_id: clientId,
      owner_email: null,
      won_at: clientId ? now : null,
      created_at: now,
      updated_at: now,
    });
  });

  return { deals, clients, invoices, nextClientId };
}
