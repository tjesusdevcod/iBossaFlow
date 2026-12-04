"use client";
import { useEffect, useRef } from "react";
import { useData } from "./DataProvider";

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <section className="mb-4 grid border-[3px] border-ink bg-ink text-snow md:grid-cols-[1fr_auto]">
      <div className="p-6 md:p-8">
        <h1 className="display text-5xl md:text-7xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-xl border-t-2 border-snow pt-3 text-sm md:text-base">{subtitle}</p>}
      </div>
      {action && <div className="flex items-end p-6 md:p-8">{action}</div>}
    </section>
  );
}

export function Modal({
  title,
  open,
  onClose,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(720px,calc(100vw-2rem))] border-[3px] border-ink bg-snow p-0 shadow-[8px_8px_0_#000] backdrop:bg-black/40"
    >
      {open && (
        <div>
          <div className="flex items-center justify-between border-b-[3px] border-ink bg-ink px-5 py-3 text-snow">
            <h2 className="display text-2xl">{title}</h2>
            <button onClick={onClose} aria-label="fechar" className="text-2xl font-bold leading-none">
              ×
            </button>
          </div>
          <div className="p-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}

export function ErrorBanner() {
  const { error, clearError } = useData();
  if (!error) return null;
  return (
    <div role="alert" className="flex items-center justify-between gap-4 border-[3px] border-ink bg-ink px-4 py-3 text-snow">
      <span>algo deu errado: {error}</span>
      <button onClick={clearError} className="font-bold">
        ok
      </button>
    </div>
  );
}

export function Stat({ label, value, hint, dark }: { label: string; value: string; hint?: string; dark?: boolean }) {
  return (
    <div className={`border-[3px] border-ink p-5 ${dark ? "bg-ink text-snow" : "bg-snow"}`}>
      <p className="text-sm">{label}</p>
      <p className="display keep-case mt-2 text-2xl md:text-3xl 2xl:text-4xl break-words">{value}</p>
      {hint && <p className={`mt-2 text-xs ${dark ? "text-mist" : "text-smoke"}`}>{hint}</p>}
    </div>
  );
}
