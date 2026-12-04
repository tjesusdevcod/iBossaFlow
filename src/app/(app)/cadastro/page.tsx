"use client";
import { useMemo, useState } from "react";
import { useData } from "@/components/DataProvider";
import { Modal, PageHeader } from "@/components/ui";
import { formatClientId } from "@/lib/format";
import { isClientComplete } from "@/lib/clients";
import type { Client, ClientInput } from "@/lib/types";

export default function CadastroPage() {
  const { clients, loading, run } = useData();
  const [editing, setEditing] = useState<Client | null>(null);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((c) =>
      [formatClientId(c.id), c.razao_social, c.nome_fantasia, c.email_cobranca, c.cnpj]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [clients, query]);

  const incomplete = clients.filter((c) => !isClientComplete(c)).length;

  return (
    <>
      <PageHeader
        title="cadastro."
        subtitle="cada negócio ganho no pipe vira um cliente com ID automático. complete aqui os dados de cobrança."
      />
      <div className="box mb-4 flex flex-wrap items-center gap-4 p-4">
        <label className="field min-w-[240px] flex-1">
          buscar
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ID, razão social, e-mail..." />
        </label>
        <p className="text-sm">
          <strong>{clients.length}</strong> clientes · <strong>{incomplete}</strong> com cadastro incompleto
        </p>
      </div>
      {loading ? (
        <p className="box p-6">carregando...</p>
      ) : filtered.length === 0 ? (
        <p className="box p-6">
          nenhum cliente ainda. mova um negócio para <strong>ganho</strong> no pipe vendas para criar o primeiro.
        </p>
      ) : (
        <div className="box overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead className="bg-ink text-snow">
              <tr>
                {["ID", "razão social", "nome fantasia", "endereço", "telefone", "e-mail de cobrança", "prazo", "status", ""].map(
                  (h) => (
                    <th key={h} className="px-3 py-3 font-bold">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-t-2 border-ink hover:bg-mist">
                  <td className="px-3 py-3 font-extrabold">{formatClientId(c.id)}</td>
                  <td className="px-3 py-3">{c.razao_social}</td>
                  <td className="px-3 py-3">{c.nome_fantasia ?? "—"}</td>
                  <td className="px-3 py-3">
                    {[c.endereco, c.numero, c.complemento].filter(Boolean).join(", ") || "—"}
                  </td>
                  <td className="px-3 py-3">{c.telefone ?? "—"}</td>
                  <td className="px-3 py-3">{c.email_cobranca ?? "—"}</td>
                  <td className="px-3 py-3">{c.prazo_pagamento != null ? `${c.prazo_pagamento} dias` : "—"}</td>
                  <td className="px-3 py-3">
                    {isClientComplete(c) ? (
                      <span className="border border-ink px-1.5 py-0.5 text-xs">completo</span>
                    ) : (
                      <span className="bg-ink px-1.5 py-0.5 text-xs font-bold text-snow">incompleto</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <button className="font-bold underline" onClick={() => setEditing(c)}>
                      editar →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal
        title={editing ? `cliente ${formatClientId(editing.id)}.` : ""}
        open={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <ClientForm
            client={editing}
            onCancel={() => setEditing(null)}
            onSave={async (input) => {
              const saved = await run((r) => r.updateClient(editing.id, input));
              if (saved) setEditing(null);
            }}
          />
        )}
      </Modal>
    </>
  );
}

function ClientForm({
  client,
  onSave,
  onCancel,
}: {
  client: Client;
  onSave: (input: ClientInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<ClientInput>({
    razao_social: client.razao_social,
    nome_fantasia: client.nome_fantasia,
    cnpj: client.cnpj,
    endereco: client.endereco,
    numero: client.numero,
    complemento: client.complemento,
    telefone: client.telefone,
    email_cobranca: client.email_cobranca,
    prazo_pagamento: client.prazo_pagamento,
  });
  const [saving, setSaving] = useState(false);
  const text = (k: Exclude<keyof ClientInput, "prazo_pagamento">) => ({
    value: form[k] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value || null })),
  });

  return (
    <form
      className="grid gap-4 md:grid-cols-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        await onSave({ ...form, razao_social: form.razao_social.trim() });
        setSaving(false);
      }}
    >
      <label className="field md:col-span-1">
        ID
        <input value={formatClientId(client.id)} disabled />
      </label>
      <label className="field md:col-span-5">
        razão social *
        <input required {...text("razao_social")} />
      </label>
      <label className="field md:col-span-4">
        nome fantasia
        <input {...text("nome_fantasia")} />
      </label>
      <label className="field md:col-span-2">
        CNPJ
        <input {...text("cnpj")} placeholder="00.000.000/0000-00" />
      </label>
      <label className="field md:col-span-4">
        endereço
        <input {...text("endereco")} />
      </label>
      <label className="field md:col-span-2">
        número
        <input {...text("numero")} />
      </label>
      <label className="field md:col-span-3">
        complemento
        <input {...text("complemento")} />
      </label>
      <label className="field md:col-span-3">
        telefone
        <input {...text("telefone")} />
      </label>
      <label className="field md:col-span-4">
        e-mail de cobrança
        <input type="email" {...text("email_cobranca")} />
      </label>
      <label className="field md:col-span-2">
        prazo de pagamento (dias)
        <input
          type="number"
          min={0}
          value={form.prazo_pagamento ?? ""}
          onChange={(e) =>
            setForm((f) => ({ ...f, prazo_pagamento: e.target.value === "" ? null : Number(e.target.value) }))
          }
        />
      </label>
      <div className="flex justify-end gap-3 md:col-span-6">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          cancelar
        </button>
        <button className="btn" disabled={saving}>
          {saving ? "salvando..." : "salvar"} <span>→</span>
        </button>
      </div>
    </form>
  );
}
