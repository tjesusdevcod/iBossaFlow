"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getRepo } from "@/lib/data";
import type { Repo } from "@/lib/data/repo";
import type { Client, Deal, Invoice } from "@/lib/types";

interface DataState {
  repo: Repo;
  deals: Deal[];
  clients: Client[];
  invoices: Invoice[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  /** Executa uma ação e recarrega os dados; mostra o erro se falhar. */
  run: <T>(fn: (repo: Repo) => Promise<T>) => Promise<T | undefined>;
  clearError: () => void;
}

const Ctx = createContext<DataState | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const repo = useMemo(() => getRepo(), []);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [d, c, i] = await Promise.all([repo.listDeals(), repo.listClients(), repo.listInvoices()]);
      setDeals(d);
      setClients(c);
      setInvoices(i);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [repo]);

  const run = useCallback(
    async <T,>(fn: (r: Repo) => Promise<T>) => {
      try {
        const result = await fn(repo);
        await refresh();
        return result;
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        await refresh();
        return undefined;
      }
    },
    [repo, refresh],
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value: DataState = {
    repo,
    deals,
    clients,
    invoices,
    loading,
    error,
    refresh,
    run,
    clearError: () => setError(null),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useData(): DataState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useData fora do DataProvider");
  return ctx;
}
