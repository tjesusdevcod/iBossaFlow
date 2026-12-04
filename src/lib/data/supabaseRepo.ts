"use client";
import { getBrowserSupabase } from "../supabase/client";
import type { Repo } from "./repo";

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

export function createSupabaseRepo(): Repo {
  const db = () => getBrowserSupabase();
  return {
    async listDeals() {
      return check(await db().from("deals").select("*").order("created_at", { ascending: false }));
    },
    async createDeal(input) {
      return check(await db().from("deals").insert(input).select().single());
    },
    async updateDeal(id, input) {
      return check(await db().from("deals").update(input).eq("id", id).select().single());
    },
    async moveDeal(id, stage) {
      return check(await db().from("deals").update({ stage }).eq("id", id).select().single());
    },
    async deleteDeal(id) {
      check(await db().from("deals").delete().eq("id", id));
    },
    async listClients() {
      return check(await db().from("clients").select("*").order("id", { ascending: false }));
    },
    async updateClient(id, input) {
      return check(await db().from("clients").update(input).eq("id", id).select().single());
    },
    async listInvoices() {
      return check(await db().from("invoices").select("*").order("created_at", { ascending: false }));
    },
    async createInvoice(input) {
      return check(await db().from("invoices").insert(input).select().single());
    },
    async updateInvoice(id, input) {
      const { id: _ignored, created_at: _c, ...rest } = input;
      return check(await db().from("invoices").update(rest).eq("id", id).select().single());
    },
    async deleteInvoice(id) {
      check(await db().from("invoices").delete().eq("id", id));
    },
  };
}
