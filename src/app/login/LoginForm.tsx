"use client";
import { useActionState } from "react";
import { requestLogin, type LoginState } from "./actions";

export function LoginForm({ demo }: { demo: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(requestLogin, { status: "idle" });
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="field">
        e-mail
        <input name="email" type="email" required placeholder="voce@bossaflow.com.br" autoComplete="email" />
      </label>
      <button className={`btn justify-between ${demo ? "" : "btn-ghost"}`} disabled={pending}>
        {pending ? "enviando..." : demo ? "entrar na demonstração" : "receber link de acesso"} <span>→</span>
      </button>
      {state.message && (
        <p role="status" className={state.status === "error" ? "border-2 border-ink bg-ink p-3 text-snow" : "border-2 border-ink p-3"}>
          {state.message}
        </p>
      )}
    </form>
  );
}
