"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/login/actions";

const ITEMS = [
  { href: "/pipe", label: "pipe vendas" },
  { href: "/cadastro", label: "cadastro" },
  { href: "/financeiro", label: "financeiro" },
  { href: "/dashboard", label: "dashboard" },
];

export function Nav({ email, demo }: { email: string | null; demo: boolean }) {
  const path = usePathname();
  return (
    <header className="grid grid-cols-2 border-[3px] border-ink bg-snow md:grid-cols-[1.2fr_repeat(4,1fr)_auto]">
      <Link href="/pipe" className="border-b-[3px] border-ink px-5 py-4 text-lg font-extrabold md:border-r-[3px] md:border-b-0">
        ibossa flow.
      </Link>
      <form action={signOut} className="contents md:hidden">
        <button className="border-b-[3px] border-l-[3px] border-ink bg-ink px-5 py-4 text-right font-bold text-snow">
          sair →
        </button>
      </form>
      {ITEMS.map((item, i) => {
        const active = path.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={[
              "border-ink px-5 py-4 transition-colors",
              i % 2 === 1 ? "border-l-[3px] md:border-l-0" : "",
              i < 2 ? "border-b-[3px] md:border-b-0" : "",
              "md:border-r-[3px]",
              active ? "bg-ink font-bold text-snow" : "hover:bg-mist",
            ].join(" ")}
          >
            {item.label}
          </Link>
        );
      })}
      <form action={signOut} className="hidden md:block">
        <button
          className="h-full w-full bg-ink px-6 py-4 text-left font-bold text-snow hover:bg-snow hover:text-ink"
          title={email ?? undefined}
        >
          {demo ? "sair da demo →" : "sair →"}
        </button>
      </form>
    </header>
  );
}
