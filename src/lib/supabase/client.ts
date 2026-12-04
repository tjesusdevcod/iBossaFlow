"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./env";

let client: SupabaseClient | null = null;

export function getBrowserSupabase(): SupabaseClient {
  const env = supabaseEnv();
  if (!env) throw new Error("Supabase não configurado");
  client ??= createBrowserClient(env.url, env.anonKey);
  return client;
}
