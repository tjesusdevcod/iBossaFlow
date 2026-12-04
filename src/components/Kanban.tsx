"use client";
import { useState } from "react";

export interface KanbanColumn<S extends string> {
  id: S;
  label: string;
  footer?: string;
}

export function Kanban<S extends string, T extends { id: string }>({
  columns,
  items,
  getStage,
  onMove,
  renderCard,
  dark,
}: {
  columns: readonly KanbanColumn<S>[];
  items: T[];
  getStage: (item: T) => S;
  onMove: (item: T, to: S) => void;
  renderCard: (item: T) => React.ReactNode;
  dark?: (stage: S) => boolean;
}) {
  const [over, setOver] = useState<S | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  return (
    <div className="overflow-x-auto pb-2">
      <div
        className="grid gap-0 border-[3px] border-ink"
        style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(240px, 1fr))` }}
      >
        {columns.map((col, i) => {
          const colItems = items.filter((it) => getStage(it) === col.id);
          const isDark = dark?.(col.id) ?? false;
          return (
            <section
              key={col.id}
              aria-label={col.label}
              data-over={over === col.id}
              className={`kanban-col flex min-h-[60vh] flex-col ${i > 0 ? "border-l-[3px] border-ink" : ""} ${
                isDark ? "bg-ink text-snow" : "bg-snow"
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(col.id);
              }}
              onDragLeave={() => setOver((o) => (o === col.id ? null : o))}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                const id = e.dataTransfer.getData("text/plain") || dragId;
                const item = items.find((it) => it.id === id);
                if (item && getStage(item) !== col.id) onMove(item, col.id);
                setDragId(null);
              }}
            >
              <header className={`border-b-[3px] p-4 ${isDark ? "border-snow" : "border-ink"}`}>
                <p className="text-xs">{String(i + 1).padStart(2, "0")} /</p>
                <h2 className="mt-1 text-lg font-extrabold leading-tight [font-stretch:115%] lowercase break-words [overflow-wrap:anywhere]">{col.label}</h2>
                <p className="mt-1 text-xs opacity-75">
                  {colItems.length} {colItems.length === 1 ? "item" : "itens"}
                  {col.footer ? ` · ${col.footer}` : ""}
                </p>
              </header>
              <div className="flex flex-1 flex-col gap-3 p-3">
                {colItems.map((it) => (
                  <div
                    key={it.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", it.id);
                      e.dataTransfer.effectAllowed = "move";
                      setDragId(it.id);
                    }}
                    onDragEnd={() => setDragId(null)}
                    className={`cursor-grab text-ink active:cursor-grabbing ${dragId === it.id ? "opacity-40" : ""}`}
                  >
                    {renderCard(it)}
                  </div>
                ))}
                {colItems.length === 0 && (
                  <p className={`border-2 border-dashed p-4 text-center text-xs ${isDark ? "border-snow/50" : "border-ink/40"}`}>
                    arraste um card para cá
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** Seletor de fase para mover sem arrastar (útil no celular e no teclado). */
export function StageSelect<S extends string>({
  value,
  columns,
  onChange,
  label,
}: {
  value: S;
  columns: readonly KanbanColumn<S>[];
  onChange: (to: S) => void;
  label: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => onChange(e.target.value as S)}
      className="w-full border-2 border-ink bg-snow px-2 py-1 text-xs"
    >
      {columns.map((c) => (
        <option key={c.id} value={c.id}>
          mover para: {c.label}
        </option>
      ))}
    </select>
  );
}
