import type { Client, Deal, Invoice } from "../types";
import type { Repo } from "./repo";

export interface MemoryState {
  deals: Deal[];
  clients: Client[];
  invoices: Invoice[];
  nextClientId: number;
}

export interface StateStorage {
  load(): MemoryState | null;
  save(state: MemoryState): void;
}

export function emptyState(): MemoryState {
  return { deals: [], clients: [], invoices: [], nextClientId: 1 };
}

function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/**
 * Repositório em memória (modo demonstração e testes).
 * Reproduz as regras do banco: ao entrar em Ganho, cria cliente com ID sequencial
 * e um faturamento pendente com o valor do negócio.
 */
export function createMemoryRepo(storage: StateStorage, seed: () => MemoryState = emptyState): Repo {
  let state = storage.load() ?? seed();
  const persist = () => storage.save(state);

  function applyWon(deal: Deal): Deal {
    if (deal.stage !== "ganho" || deal.client_id != null) return deal;
    const now = new Date().toISOString();
    const client: Client = {
      id: state.nextClientId++,
      deal_id: deal.id,
      razao_social: deal.company,
      nome_fantasia: null,
      cnpj: null,
      endereco: null,
      numero: null,
      complemento: null,
      telefone: deal.contact_phone,
      email_cobranca: deal.contact_email,
      prazo_pagamento: null,
      created_at: now,
    };
    state.clients = [client, ...state.clients];
    state.invoices = [
      {
        id: uid(),
        client_id: client.id,
        deal_id: deal.id,
        description: deal.title,
        amount: deal.value,
        status: "pendente",
        issue_date: null,
        due_date: null,
        paid_at: null,
        created_at: now,
      },
      ...state.invoices,
    ];
    return { ...deal, client_id: client.id, won_at: deal.won_at ?? now };
  }

  function replaceDeal(id: string, patch: Partial<Deal>): Deal {
    const current = state.deals.find((d) => d.id === id);
    if (!current) throw new Error("Negócio não encontrado");
    const next = applyWon({ ...current, ...patch, updated_at: new Date().toISOString() });
    state.deals = state.deals.map((d) => (d.id === id ? next : d));
    persist();
    return next;
  }

  return {
    async listDeals() {
      return [...state.deals];
    },
    async createDeal(input) {
      const now = new Date().toISOString();
      const deal = applyWon({
        id: uid(),
        title: input.title,
        company: input.company,
        contact_name: input.contact_name ?? null,
        contact_email: input.contact_email ?? null,
        contact_phone: input.contact_phone ?? null,
        value: Number(input.value) || 0,
        stage: input.stage ?? "lead",
        next_follow_up: input.next_follow_up ?? null,
        notes: input.notes ?? null,
        client_id: null,
        owner_email: null,
        won_at: null,
        created_at: now,
        updated_at: now,
      });
      state.deals = [deal, ...state.deals];
      persist();
      return deal;
    },
    async updateDeal(id, input) {
      return replaceDeal(id, input);
    },
    async moveDeal(id, stage) {
      return replaceDeal(id, { stage });
    },
    async deleteDeal(id) {
      state.deals = state.deals.filter((d) => d.id !== id);
      state.clients = state.clients.map((c) => (c.deal_id === id ? { ...c, deal_id: null } : c));
      state.invoices = state.invoices.map((i) => (i.deal_id === id ? { ...i, deal_id: null } : i));
      persist();
    },
    async listClients() {
      return [...state.clients];
    },
    async updateClient(id, input) {
      const current = state.clients.find((c) => c.id === id);
      if (!current) throw new Error("Cliente não encontrado");
      const next = { ...current, ...input };
      state.clients = state.clients.map((c) => (c.id === id ? next : c));
      persist();
      return next;
    },
    async listInvoices() {
      return [...state.invoices];
    },
    async createInvoice(input) {
      if (!state.clients.some((c) => c.id === input.client_id)) throw new Error("Cliente não encontrado");
      const inv: Invoice = {
        id: uid(),
        client_id: input.client_id,
        deal_id: null,
        description: input.description,
        amount: Number(input.amount) || 0,
        status: input.status ?? "pendente",
        issue_date: input.issue_date ?? null,
        due_date: input.due_date ?? null,
        paid_at: null,
        created_at: new Date().toISOString(),
      };
      state.invoices = [inv, ...state.invoices];
      persist();
      return inv;
    },
    async updateInvoice(id, input) {
      const current = state.invoices.find((i) => i.id === id);
      if (!current) throw new Error("Faturamento não encontrado");
      const next = { ...current, ...input, id: current.id };
      state.invoices = state.invoices.map((i) => (i.id === id ? next : i));
      persist();
      return next;
    },
    async deleteInvoice(id) {
      state.invoices = state.invoices.filter((i) => i.id !== id);
      persist();
    },
  };
}

export function memoryStorage(initial: MemoryState | null = null): StateStorage {
  let saved = initial;
  return {
    load: () => (saved ? structuredClone(saved) : null),
    save: (s) => {
      saved = structuredClone(s);
    },
  };
}

export function localStorageStorage(key: string): StateStorage {
  return {
    load() {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as MemoryState) : null;
      } catch {
        return null;
      }
    },
    save(s) {
      try {
        window.localStorage.setItem(key, JSON.stringify(s));
      } catch {
        // armazenamento indisponível: segue só em memória
      }
    },
  };
}
