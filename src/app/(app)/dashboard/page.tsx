"use client";
import { useData } from "@/components/DataProvider";
import { BillingChart, FunnelChart } from "@/components/charts";
import { PageHeader, Stat } from "@/components/ui";
import { formatBRL, today } from "@/lib/format";
import { conversionRate, invoiceTotals, monthlyBilling, overdueInvoices, salesFunnel } from "@/lib/metrics";

export default function DashboardPage() {
  const { deals, invoices, loading } = useData();
  if (loading) return <p className="box p-6">carregando...</p>;

  const ref = today();
  const open = deals.filter((d) => !["ganho", "lost"].includes(d.stage));
  const won = deals.filter((d) => d.stage === "ganho");
  const totals = invoiceTotals(invoices);
  const overdue = overdueInvoices(invoices, ref);
  const funnel = salesFunnel(deals);
  const billing = monthlyBilling(invoices, ref, 6);

  return (
    <>
      <PageHeader title="dashboard." subtitle="o funil de vendas e o faturamento do negócio, num lugar só." />
      <div className="mb-4 grid grid-cols-2 gap-0 lg:grid-cols-4 [&>*]:-mt-[3px] [&>*]:-ml-[3px] pl-[3px] pt-[3px]">
        <Stat label="pipe em aberto" value={formatBRL(open.reduce((s, d) => s + Number(d.value), 0))} hint={`${open.length} negócios`} />
        <Stat label="ganho" value={formatBRL(won.reduce((s, d) => s + Number(d.value), 0))} hint={`${won.length} negócios`} />
        <Stat
          label="taxa de conversão"
          value={`${Math.round(conversionRate(deals) * 100)}%`}
          hint="ganhos ÷ (ganhos + lost)"
        />
        <Stat label="recebido" value={formatBRL(totals.pago)} hint="faturamentos pagos" dark />
        <Stat label="pendente de faturamento" value={formatBRL(totals.pendente)} />
        <Stat label="aguardando pagamento" value={formatBRL(totals.aguardando)} />
        <Stat
          label="vencidos"
          value={formatBRL(overdue.reduce((s, i) => s + Number(i.amount), 0))}
          hint={`${overdue.length} faturamentos`}
          dark={overdue.length > 0}
        />
        <Stat label="clientes" value={String(new Set(invoices.map((i) => i.client_id)).size)} hint="com faturamento" />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <section className="box p-5">
          <h2 className="display text-3xl">funil de vendas.</h2>
          <p className="mt-1 text-sm text-smoke">negócios que chegaram a cada fase (quem avançou conta nas fases anteriores).</p>
          <FunnelChart data={funnel} />
        </section>
        <section className="box p-5">
          <h2 className="display text-3xl">faturamento.</h2>
          <p className="mt-1 text-sm text-smoke">últimos 6 meses: faturado (pela emissão) e recebido (pela data de pagamento).</p>
          <BillingChart data={billing} />
        </section>
      </div>
    </>
  );
}
