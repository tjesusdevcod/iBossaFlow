const DEFAULT_DOMAIN = "bossaflow.com.br";
const DEFAULT_EMAILS = "sj.thiago@gmail.com";

function list(value: string | undefined, fallback: string): string[] {
  return (value ?? fallback)
    .split(",")
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);
}

export function allowedDomains(): string[] {
  return list(process.env.NEXT_PUBLIC_ALLOWED_DOMAIN, DEFAULT_DOMAIN);
}

export function allowedEmails(): string[] {
  return list(process.env.NEXT_PUBLIC_ALLOWED_EMAILS, DEFAULT_EMAILS);
}

/** Retorna true se o e-mail pode acessar o iBossaFlow. */
export function isAllowedEmail(
  email: string | null | undefined,
  domains: string[] = allowedDomains(),
  emails: string[] = allowedEmails(),
): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  // exatamente um "@" e parte local não vazia
  const parts = normalized.split("@");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return false;
  if (emails.includes(normalized)) return true;
  return domains.includes(parts[1]);
}
