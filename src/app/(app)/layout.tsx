import { DataProvider } from "@/components/DataProvider";
import { ErrorBanner } from "@/components/ui";
import { Nav } from "@/components/Nav";
import { isDemoMode } from "@/lib/supabase/env";
import { getServerSupabase } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await getServerSupabase();
  const email = supabase ? ((await supabase.auth.getUser()).data.user?.email ?? null) : null;
  const demo = isDemoMode();
  return (
    <DataProvider>
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4 p-3 md:p-5">
        <Nav email={email} demo={demo} />
        {demo && (
          <p className="border-[3px] border-dashed border-ink bg-snow px-4 py-2 text-sm">
            modo demonstração: banco ainda não configurado, os dados ficam só neste navegador.
          </p>
        )}
        <ErrorBanner />
        <main>{children}</main>
        <footer className="py-6 text-sm text-smoke">ibossa flow. · automação que flui</footer>
      </div>
    </DataProvider>
  );
}
