"use client";
import { useMemo, useState } from "react";
import { useData } from "@/components/DataProvider";
import { Kanban, StageSelect } from "@/components/Kanban";
import { Modal, PageHeader } from "@/components/ui";
import { invoiceMovePatch } from "@/lib/data/repo";
import { formatBRL, formatClientId, formatDate, today } from "@/lib/format";
import { invoiceTotals } from "@/lib/metrics";
import { INVOICE_STAGES, type Client, type Invoice, type InvoiceStage } from "@/lib/types";

export default function FinanceiroPage() {
  const { invoices, clients, loading, run } = useData();
  const [editing, setEditing] = useState<Invoice | "new" | null>(null);
  const clientById = useMemo(() => new Map(clients.map((c) => [c.id, c])), [clients]);
  const totals = invoiceTotals(invoices);
  const columns = INVOICE_STAGES.map((s) => ({ ...s, footer: formatBRL(totals[s.id]) }));

  function move(inv: Invoice, to: InvoiceStage) {
    const client = clientById.get(inv.client_id);
    const patch = invoiceMovePatch(inv, to, { today: today(), prazoPagamento: client?.prazo_pagamento ?? null });
    void run((r) => r.updateInvoice(inv.id, patch));
  }

  return (
    <>
      <PageHeader
        title="financeiro."
        subtitle="acompanhe cada faturamento: pendente de faturamento, aguardando pagamento e pago. o vencimento usa o prazo de pagamento do cadastro."
        action={
          <button className="btn btn-ghost" onClick={() => setEditing("new")} disabled={clients.length === 0}>
            novo faturamento <span>→</span>
          </button>
        }
      />
      {loading ? (
        <p className="box p-6">carregando...</p>
      ) : (
        <Kanban
          columns={columns}
          items={invoices}
          getStage={(i) => i.status}
          onMove={move}
          dark={(s) => s === "pago"}
          renderCard={(inv) => (
            <InvoiceCard
              invoice={inv}
              client={clientById.get(inv.client_id)}
              onOpen={() => setEditing(inv)}
              onMove={(to) => move(inv, to)}
            />
          )}
        />
      )}
      <Modal
        title={editing === "new" ? "novo faturamento." : "editar faturamento."}
        open={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing !== null && (
          <InvoiceForm
            invoice={editing === "new" ? null : editing}
            clients={clients}
            onCancel={() => setEditing(null)}
            onDelete={
              editing === "new"
                ? undefined
                : async () => {
                    await run((r) => r.deleteInvoice(editing.id));
                    setEditing(null);
                  }
            }
            onSave={async (data) => {
              const inv = editing === "new" ? null : editing;
              const saved = await run((r) =>
                inv
                  ? r.updateInvoice(inv.id, data)
                  : r.createInvoice({
                      client_id: data.client_id!,
                      description: data.description!,
                      amount: data.amount ?? 0,
                      issue_date: data.issue_date ?? null,
                      due_date: data.due_date ?? null,
                    }),
              );
              if (saved) setEditing(null);
            }}
          />
        )}
      </Modal>
    </>
  );
}

function InvoiceCard({
  invoice,
  client,
  onOpen,
  onMove,
}: {
  invoice: Invoice;
  client: Client | undefined;
  onOpen: () => void;
  onMove: (to: InvoiceStage) => void;
}) {
  const overdue = invoice.status === "aguardando" && invoice.due_date != null && invoice.due_date < today();
  return (
    <article className="border-[3px] border-ink bg-snow">
      <button onClick={onOpen} className="block w-full p-3 text-left hover:bg-mist">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs text-smoke">{client?.nome_fantasia || client?.razao_social || "cliente removido"}</p>
          <span className="shrink-0 bg-ink px-1.5 py-0.5 text-[10px] font-bold text-snow">
            {formatClientId(invoice.client_id)}
          </span>
        </div>
        <h3 className="mt-1 font-bold leading-snug">{invoice.description}</h3>
        <p className="mt-2 text-lg font-extrabold [font-stretch:115%]">{formatBRL(invoice.amount)}</p>
        <dl className="mt-2 grid grid-cols-2 gap-x-2 text-xs">
          {invoice.issue_date && (
            <>
              <dt>emissão</dt>
              <dd>{formatDate(invoice.issue_date)}</dd>
            </>
          )}
          {invoice.due_date && (
            <>
              <dt>vencimento</dt>
              <dd className={overdue ? "font-bold" : ""}>{formatDate(invoice.due_date)}</dd>
            </>
          )}
          {invoice.paid_at && (
            <>
              <dt>pago em</dt>
              <dd>{formatDate(invoice.paid_at)}</dd>
            </>
          )}
        </dl>
        {overdue && <p className="mt-2 inline-block bg-ink px-1.5 py-0.5 text-xs font-bold text-snow">vencido</p>}
      </button>
      <div className="border-t-2 border-ink p-2">
        <StageSelect label={`mover ${invoice.description}`} value={invoice.status} columns={INVOICE_STAGES} onChange={onMove} />
      </div>
    </article>
  );
}

function InvoiceForm({
  invoice,
  clients,
  onSave,
  onCancel,
  onDelete,
}: {
  invoice: Invoice | null;
  clients: Client[];
  onSave: (data: Partial<Invoice>) => Promise<void>;
  onCancel: () => void;
  onDelete?: () => Promise<void>;
}) {
  const [form, setForm] = useState({
    client_id: invoice?.client_id ?? clients[0]?.id ?? 0,
    description: invoice?.description ?? "",
    amount: invoice?.amount ?? 0,
    issue_date: invoice?.issue_date ?? "",
    due_date: invoice?.due_date ?? "",
    paid_at: invoice?.paid_at ?? "",
  });
  const [saving, setSaving] = useState(false);

  return (
    <form
      className="grid gap-4 md:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        await onSave({
          client_id: Number(form.client_id),
          description: form.description,
          amount: Number(form.amount) || 0,
          issue_date: form.issue_date || null,
          due_date: form.due_date || null,
          ...(invoice ? { paid_at: form.paid_at || null } : {}),
        });
        setSaving(false);
      }}
    >
      <label className="field md:col-span-2">
        cliente *
        <select
          required
          value={form.client_id}
          disabled={invoice !== null}
          onChange={(e) => setForm((f) => ({ ...f, client_id: Number(e.target.value) }))}
        >
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {formatClientId(c.id)} · {c.nome_fantasia || c.razao_social}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        descrição *
        <input required value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
      </label>
      <label className="field">
        valor (R$)
        <input
          type="number"
          min={0}
          step="0.01"
          value={form.amount}
          onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value) }))}
        />
      </label>
      <label className="field">
        data de emissão
        <input type="date" value={form.issue_date} onChange={(e) => setForm((f) => ({ ...f, issue_date: e.target.value }))} />
      </label>
      <label className="field">
        vencimento
        <input type="date" value={form.due_date} onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))} />
      </label>
      {invoice?.status === "pago" && (
        <label className="field">
          pago em
          <input type="date" value={form.paid_at} onChange={(e) => setForm((f) => ({ ...f, paid_at: e.target.value }))} />
        </label>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
        {onDelete ? (
          <button
            type="button"
            className="text-sm underline"
            onClick={() => {
              if (window.confirm("excluir este faturamento?")) void onDelete();
            }}
          >
            excluir
          </button>
        ) : (
          <span />
        )}
        <div className="flex gap-3">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            cancelar
          </button>
          <button className="btn" disabled={saving}>
            {saving ? "salvando..." : "salvar"} <span>→</span>
          </button>
        </div>
      </div>
    </form>
  );
}
