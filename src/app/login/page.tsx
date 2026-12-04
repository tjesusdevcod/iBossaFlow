import { isDemoMode } from "@/lib/supabase/env";
import { signInWithGoogle } from "./actions";
import { LoginForm } from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ erro?: string; detalhe?: string }> }) {
  const { erro, detalhe } = await searchParams;
  const demo = isDemoMode();
  return (
    <main className="mx-auto grid min-h-screen max-w-5xl place-items-center p-4 md:p-8">
      <div className="grid w-full border-[3px] border-ink md:grid-cols-2">
        <section className="flex flex-col justify-between gap-10 bg-ink p-8 text-snow md:p-12">
          <p className="text-lg font-bold">bossa flow.</p>
          <h1 className="display text-6xl md:text-8xl">
            i bossa
            <br />
            flow.
          </h1>
          <p className="max-w-xs">pipe de vendas, cadastro, financeiro e números do negócio, num fluxo só.</p>
        </section>
        <section className="flex flex-col gap-6 bg-snow p-8 md:p-12">
          <h2 className="display text-4xl">entrar.</h2>
          <p className="text-sm text-smoke">
            acesso restrito a e-mails <strong className="text-ink">@bossaflow.com.br</strong>. entre com sua conta
            google ou receba um link no e-mail, sem senha.
          </p>
          {erro === "acesso" && (
            <p className="border-2 border-ink bg-ink p-3 text-snow">este e-mail não tem acesso ao iBossaFlow.</p>
          )}
          {erro === "google" && (
            <p className="border-2 border-ink p-3">não foi possível entrar com o google. tente de novo ou use o link por e-mail.</p>
          )}
          {erro === "link" && <p className="border-2 border-ink p-3">o link expirou ou é inválido. tente entrar de novo.</p>}
          {erro === "provedor" && <p className="border-2 border-ink p-3">o login não foi concluído. tente de novo.</p>}
          {erro && detalhe && <p className="text-xs text-smoke">detalhe técnico: {detalhe}</p>}
          {demo && (
            <p className="border-2 border-dashed border-ink p-3 text-sm">
              modo demonstração: o banco ainda não está configurado, os dados ficam só neste navegador.
            </p>
          )}
          {!demo && (
            <>
              <form action={signInWithGoogle}>
                <button className="btn w-full justify-between">
                  <span className="flex items-center gap-3">
                    <GoogleIcon /> entrar com google
                  </span>
                  <span>→</span>
                </button>
              </form>
              <div className="flex items-center gap-3 text-xs text-smoke">
                <span className="h-0.5 flex-1 bg-ink/20" /> ou receba um link por e-mail <span className="h-0.5 flex-1 bg-ink/20" />
              </div>
            </>
          )}
          <LoginForm demo={demo} />
        </section>
      </div>
    </main>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" className="shrink-0 bg-snow p-0.5">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
