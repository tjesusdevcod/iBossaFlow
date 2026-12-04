import { isDemoMode } from "@/lib/supabase/env";
import { LoginForm } from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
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
            acesso restrito a e-mails <strong className="text-ink">@bossaflow.com.br</strong>. você recebe um link no
            e-mail para entrar, sem senha.
          </p>
          {erro === "acesso" && (
            <p className="border-2 border-ink bg-ink p-3 text-snow">este e-mail não tem acesso ao iBossaFlow.</p>
          )}
          {erro === "link" && <p className="border-2 border-ink p-3">o link expirou ou é inválido. peça um novo.</p>}
          {demo && (
            <p className="border-2 border-dashed border-ink p-3 text-sm">
              modo demonstração: o banco ainda não está configurado, os dados ficam só neste navegador.
            </p>
          )}
          <LoginForm demo={demo} />
        </section>
      </div>
    </main>
  );
}
