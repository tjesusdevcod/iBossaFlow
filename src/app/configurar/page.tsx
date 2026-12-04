import { hasSecretKeyMisconfig } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default function ConfigurarPage() {
  return (
    <main className="mx-auto grid min-h-screen max-w-3xl place-items-center p-4">
      <section className="box w-full p-8 md:p-12">
        <h1 className="display text-5xl md:text-6xl">quase lá.</h1>
        {hasSecretKeyMisconfig() && (
          <p className="mt-6 border-2 border-ink bg-ink p-3 text-snow">
            a variável NEXT_PUBLIC_SUPABASE_ANON_KEY está com a chave <strong>secreta</strong> do Supabase. troque pela
            chave <strong>publishable</strong> (sb_publishable_…) ou anon, faça redeploy e gere uma nova chave secreta no
            Supabase.
          </p>
        )}
        <p className="mt-6">
          o iBossaFlow ainda não está conectado ao banco de dados. configure as variáveis{" "}
          <code className="bg-mist px-1">NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
          <code className="bg-mist px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> no Vercel e faça um novo deploy.
        </p>
        <p className="mt-4 text-sm text-smoke">o passo a passo está no README do repositório.</p>
      </section>
    </main>
  );
}
