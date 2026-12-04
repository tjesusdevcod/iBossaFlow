export function supabaseEnv(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

/**
 * Sem Supabase, o app roda em modo demonstração (dados só no navegador).
 * Em produção isso só acontece se NEXT_PUBLIC_DEMO=1, para nunca abrir o app sem login por engano.
 */
export function isDemoMode(): boolean {
  if (supabaseEnv()) return false;
  return process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEMO === "1";
}

/** Produção sem banco configurado e sem demo liberada: o app fica bloqueado. */
export function isMisconfigured(): boolean {
  return supabaseEnv() === null && !isDemoMode();
}
