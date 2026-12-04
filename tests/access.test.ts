import { describe, expect, it } from "vitest";
import { isAllowedEmail } from "@/lib/access";

const domains = ["bossaflow.com.br"];
const emails = ["sj.thiago@gmail.com"];

describe("isAllowedEmail", () => {
  it("libera qualquer e-mail @bossaflow.com.br", () => {
    expect(isAllowedEmail("thiago@bossaflow.com.br", domains, emails)).toBe(true);
    expect(isAllowedEmail("  Contato@BossaFlow.com.br ", domains, emails)).toBe(true);
  });
  it("libera o e-mail pessoal autorizado", () => {
    expect(isAllowedEmail("sj.thiago@gmail.com", domains, emails)).toBe(true);
    expect(isAllowedEmail("SJ.Thiago@Gmail.com", domains, emails)).toBe(true);
  });
  it("bloqueia outros e-mails e domínios parecidos", () => {
    expect(isAllowedEmail("sj.thiago@mail.com", domains, emails)).toBe(false);
    expect(isAllowedEmail("alguem@gmail.com", domains, emails)).toBe(false);
    expect(isAllowedEmail("x@fakebossaflow.com.br", domains, emails)).toBe(false);
    expect(isAllowedEmail("x@bossaflow.com.br.evil.com", domains, emails)).toBe(false);
    expect(isAllowedEmail("a@b@bossaflow.com.br", domains, emails)).toBe(false);
    expect(isAllowedEmail("@bossaflow.com.br", domains, emails)).toBe(false);
    expect(isAllowedEmail("", domains, emails)).toBe(false);
    expect(isAllowedEmail(null, domains, emails)).toBe(false);
  });
  it("usa os padrões quando não há variáveis de ambiente", () => {
    expect(isAllowedEmail("sj.thiago@gmail.com")).toBe(true);
    expect(isAllowedEmail("thiago@bossaflow.com.br")).toBe(true);
    expect(isAllowedEmail("sj.thiago@mail.com")).toBe(false);
  });
});

import { isSecretKey } from "@/lib/supabase/env";

describe("isSecretKey", () => {
  const jwt = (role: string) =>
    `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify({ role })).toString("base64url")}.sig`;
  it("detecta chaves secretas", () => {
    expect(isSecretKey("sb_secret_abc")).toBe(true);
    expect(isSecretKey(jwt("service_role"))).toBe(true);
  });
  it("aceita chaves públicas", () => {
    expect(isSecretKey("sb_publishable_abc")).toBe(false);
    expect(isSecretKey(jwt("anon"))).toBe(false);
  });
});
