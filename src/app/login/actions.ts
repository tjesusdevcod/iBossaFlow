"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isAllowedEmail } from "@/lib/access";
import { getServerSupabase } from "@/lib/supabase/server";

export interface LoginState {
  status: "idle" | "sent" | "error";
  message?: string;
}

async function siteOrigin(): Promise<string> {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function requestLogin(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!isAllowedEmail(email)) {
    return { status: "error", message: "este e-mail não tem acesso ao iBossaFlow." };
  }
  const supabase = await getServerSupabase();
  if (!supabase) redirect("/pipe"); // modo demonstração
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${await siteOrigin()}/auth/callback`, shouldCreateUser: true },
  });
  if (error) {
    if (error.status === 429 || /rate limit/i.test(error.message)) {
      return {
        status: "error",
        message: "limite de envio de e-mails atingido. confira se o link já chegou (inclusive no spam) ou tente de novo em alguns minutos.",
      };
    }
    return { status: "error", message: `não foi possível enviar o link: ${error.message}` };
  }
  return { status: "sent", message: `enviamos um link de acesso para ${email}.` };
}

export async function signInWithGoogle() {
  const supabase = await getServerSupabase();
  if (!supabase) redirect("/pipe"); // modo demonstração
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${await siteOrigin()}/auth/callback`,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) redirect("/login?erro=google");
  redirect(data.url);
}

export async function signOut() {
  const supabase = await getServerSupabase();
  if (supabase) await supabase.auth.signOut();
  redirect("/login");
}
