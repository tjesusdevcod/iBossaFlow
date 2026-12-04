import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { isAllowedEmail } from "@/lib/access";
import { getServerSupabase } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const supabase = await getServerSupabase();
  if (!supabase) return NextResponse.redirect(`${origin}/pipe`);

  const providerError = searchParams.get("error_description") ?? searchParams.get("error");
  if (providerError) {
    const access = /permiss|not allowed|403/i.test(providerError);
    return NextResponse.redirect(
      `${origin}/login?erro=${access ? "acesso" : "provedor"}&detalhe=${encodeURIComponent(providerError.slice(0, 200))}`,
    );
  }

  let ok = false;
  let detail = "";
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
    detail = error?.message ?? "";
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    ok = !error;
    detail = error?.message ?? "";
  }
  if (!ok) {
    return NextResponse.redirect(`${origin}/login?erro=link&detalhe=${encodeURIComponent(detail.slice(0, 200))}`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!isAllowedEmail(user?.email)) {
    await supabase.auth.signOut();
    return NextResponse.redirect(`${origin}/login?erro=acesso`);
  }
  return NextResponse.redirect(`${origin}/pipe`);
}
