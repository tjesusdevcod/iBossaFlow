import type { Client, ClientInput } from "./types";

const REQUIRED: Array<keyof ClientInput> = [
  "razao_social",
  "nome_fantasia",
  "endereco",
  "numero",
  "telefone",
  "email_cobranca",
  "prazo_pagamento",
];

/** Cadastro básico completo: todos os campos da especificação preenchidos (complemento é opcional). */
export function isClientComplete(c: Client): boolean {
  return REQUIRED.every((k) => c[k] !== null && c[k] !== undefined && c[k] !== "");
}
