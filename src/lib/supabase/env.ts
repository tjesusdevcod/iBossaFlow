/** Detecta chave secreta (service_role / sb_secret_) colocada por engano na variável pública. */
export function isSecretKey(key: string): boolean {
  const k = key.trim();
  if (k.startsWith("sb_secret_")) return true;
  const parts = k.split(".");
  if (parts.length === 3) {
    try {
      const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const json = typeof atob === "function" ? atob(b64) : Buffer.from(b64, "base64").toString("utf8");
      return JSON.parse(json)?.role === "service_role";
    } catch {
      return false;
    }
  }
  return false;
}

export function supabaseEnv(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey || isSecretKey(anonKey)) return null;
  return { url, anonKey };
}

/** Chave secreta configurada no lugar da pública: o app fica bloqueado com aviso. */
export function hasSecretKeyMisconfig(): boolean {
  const k = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return !!k && isSecretKey(k);
}

/**
 * Sem Supabase, o app roda em modo demonstração (dados só no navegador).
 * Em produção isso só acontece se NEXT_PUBLIC_DEMO=1, para nunca abrir o app sem login por engano.
 */
export function isDemoMode(): boolean {
  if (supabaseEnv() || hasSecretKeyMisconfig()) return false;
  return process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEMO === "1";
}

/** Produção sem banco configurado corretamente: o app fica bloqueado. */
export function isMisconfigured(): boolean {
  return supabaseEnv() === null && !isDemoMode();
}
