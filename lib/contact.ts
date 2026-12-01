export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export type ContactState =
  | { status: "idle" }
  | { status: "success"; name: string }
  | { status: "invalid" }
  | { status: "error" };

export const CONTACT_LIMITS = { name: 80, email: 254, message: 2000 } as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Shared by the client (fast feedback) and the Server Action (source of truth).
export function validateContact(input: ContactInput): boolean {
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (!name || !email || !message) return false;
  if (name.length > CONTACT_LIMITS.name) return false;
  if (email.length > CONTACT_LIMITS.email) return false;
  if (message.length > CONTACT_LIMITS.message) return false;
  return EMAIL_RE.test(email);
}
