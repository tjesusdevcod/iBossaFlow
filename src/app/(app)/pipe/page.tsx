"use client";
import { useState } from "react";
import { useData } from "@/components/DataProvider";
import { Kanban, StageSelect } from "@/components/Kanban";
import { Modal, PageHeader } from "@/components/ui";
import { formatBRL, formatClientId, formatDate, today } from "@/lib/format";
import { DEAL_STAGES, type Deal, type DealInput, type DealStage } from "@/lib/types";

const EMPTY: DealInput = {
  title: "",
  company: "",
  contact_name: "",
  contact_email: "",
  contact_phone: "",
  value: 0,
  next_follow_up: null,
  notes: "",
  stage: "lead",
};

export default function PipePage() {
  const { deals, run, loading } = useData();
  const [editing, setEditing] = useState<Deal | "new" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const columns = DEAL_STAGES.map((s) => {
    const total = deals.filter((d) => d.stage === s.id).reduce((sum, d) => sum + Number(d.value), 0);
    return { ...s, footer: formatBRL(total) };
  });

  async function move(deal: Deal, to: DealStage) {
    const updated = await run((r) => r.moveDeal(deal.id, to));
    if (updated && to === "ganho" && deal.client_id == null && updated.client_id != null) {
      setNotice(
        `negócio ganho! ${updated.company} virou o cliente ${formatClientId(updated.client_id)} e foi para o financeiro como pendente de faturamento. complete o cadastro no menu cadastro.`,
      );
    }
  }

  return (
    <>
      <PageHeader
        title="pipe vendas."
        subtitle="arraste os cards entre as fases. ao mover para ganho, o cliente recebe um ID e entra no cadastro e no financeiro automaticamente."
        action={
          <button className="btn btn-ghost" onClick={() => setEditing("new")}>
            novo lead <span>→</span>
          </button>
        }
      />
      {notice && (
        <div role="status" className="mb-4 flex items-start justify-between gap-4 border-[3px] border-ink bg-snow p-4">
          <p>{notice}</p>
          <button className="font-bold" onClick={() => setNotice(null)}>
            ok
          </button>
        </div>
      )}
      {loading ? (
        <p className="box p-6">carregando...</p>
      ) : (
        <Kanban
          columns={columns}
          items={deals}
          getStage={(d) => d.stage}
          onMove={move}
          dark={(s) => s === "ganho"}
          renderCard={(d) => <DealCard deal={d} onOpen={() => setEditing(d)} onMove={(to) => move(d, to)} />}
        />
      )}
      <Modal
        title={editing === "new" ? "novo lead." : "editar negócio."}
        open={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing !== null && (
          <DealForm
            deal={editing === "new" ? null : editing}
            onCancel={() => setEditing(null)}
            onSave={async (input) => {
              const deal = editing === "new" ? null : editing;
              const saved = await run((r) => (deal ? r.updateDeal(deal.id, input) : r.createDeal(input)));
              if (saved) setEditing(null);
            }}
            onDelete={
              editing === "new"
                ? undefined
                : async () => {
                    await run((r) => r.deleteDeal(editing.id));
                    setEditing(null);
                  }
            }
          />
        )}
      </Modal>
    </>
  );
}

function DealCard({ deal, onOpen, onMove }: { deal: Deal; onOpen: () => void; onMove: (to: DealStage) => void }) {
  const late = deal.next_follow_up != null && deal.next_follow_up < today() && !["ganho", "lost"].includes(deal.stage);
  return (
    <article className="border-[3px] border-ink bg-snow">
      <button onClick={onOpen} className="block w-full p-3 text-left hover:bg-mist">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs text-smoke">{deal.company}</p>
          {deal.client_id != null && (
            <span className="shrink-0 bg-ink px-1.5 py-0.5 text-[10px] font-bold text-snow">
              {formatClientId(deal.client_id)}
            </span>
          )}
        </div>
        <h3 className="mt-1 font-bold leading-snug">{deal.title}</h3>
        <p className="mt-2 text-lg font-extrabold [font-stretch:115%]">{formatBRL(deal.value)}</p>
        {deal.contact_name && <p className="text-xs">{deal.contact_name}</p>}
        {deal.next_follow_up && !["ganho", "lost"].includes(deal.stage) && (
          <p className={`mt-2 inline-block px-1.5 py-0.5 text-xs ${late ? "bg-ink font-bold text-snow" : "border border-ink"}`}>
            {late ? "follow-up atrasado: " : "próximo contato: "}
            {formatDate(deal.next_follow_up)}
          </p>
        )}
      </button>
      <div className="border-t-2 border-ink p-2">
        <StageSelect label={`mover ${deal.title}`} value={deal.stage} columns={DEAL_STAGES} onChange={onMove} />
      </div>
    </article>
  );
}

function DealForm({
  deal,
  onSave,
  onCancel,
  onDelete,
}: {
  deal: Deal | null;
  onSave: (input: DealInput) => Promise<void>;
  onCancel: () => void;
  onDelete?: () => Promise<void>;
}) {
  const [form, setForm] = useState<DealInput>(deal ? { ...EMPTY, ...pickDeal(deal) } : EMPTY);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof DealInput>(k: K, v: DealInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <form
      className="grid gap-4 md:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        await onSave({
          ...form,
          value: Number(form.value) || 0,
          next_follow_up: form.next_follow_up || null,
          contact_name: form.contact_name || null,
          contact_email: form.contact_email || null,
          contact_phone: form.contact_phone || null,
          notes: form.notes || null,
        });
        setSaving(false);
      }}
    >
      <label className="field md:col-span-2">
        negócio / oportunidade *
        <input required value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="ex.: integração ERP" />
      </label>
      <label className="field">
        empresa *
        <input required value={form.company} onChange={(e) => set("company", e.target.value)} />
      </label>
      <label className="field">
        valor (R$)
        <input
          type="number"
          min={0}
          step="0.01"
          value={form.value}
          onChange={(e) => set("value", e.target.value === "" ? 0 : Number(e.target.value))}
        />
      </label>
      <label className="field">
        contato
        <input value={form.contact_name ?? ""} onChange={(e) => set("contact_name", e.target.value)} />
      </label>
      <label className="field">
        e-mail do contato
        <input type="email" value={form.contact_email ?? ""} onChange={(e) => set("contact_email", e.target.value)} />
      </label>
      <label className="field">
        telefone
        <input value={form.contact_phone ?? ""} onChange={(e) => set("contact_phone", e.target.value)} />
      </label>
      <label className="field">
        próximo follow-up
        <input type="date" value={form.next_follow_up ?? ""} onChange={(e) => set("next_follow_up", e.target.value)} />
      </label>
      <label className="field">
        fase
        <select value={form.stage} onChange={(e) => set("stage", e.target.value as DealStage)}>
          {DEAL_STAGES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field md:col-span-2">
        anotações
        <textarea rows={3} value={form.notes ?? ""} onChange={(e) => set("notes", e.target.value)} />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
        {onDelete ? (
          <button
            type="button"
            className="text-sm underline"
            onClick={() => {
              if (window.confirm("excluir este negócio?")) void onDelete();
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

function pickDeal(d: Deal): DealInput {
  return {
    title: d.title,
    company: d.company,
    contact_name: d.contact_name,
    contact_email: d.contact_email,
    contact_phone: d.contact_phone,
    value: d.value,
    next_follow_up: d.next_follow_up,
    notes: d.notes,
    stage: d.stage,
  };
}
