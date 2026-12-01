"use server";

import { Resend } from "resend";
import { validateContact, type ContactState } from "@/lib/contact";

const FROM = "Arcade Vault <onboarding@resend.dev>";

function field(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function sendContactMessage(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const input = {
    name: field(formData, "name").trim(),
    email: field(formData, "email").trim(),
    message: field(formData, "message").trim(),
  };

  // Honeypot: bots fill the hidden field. Pretend success, send nothing.
  if (field(formData, "website") !== "") {
    return { status: "success", name: input.name };
  }

  if (!validateContact(input)) return { status: "invalid" };

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("Contact form: RESEND_API_KEY or CONTACT_TO_EMAIL is missing");
    return { status: "error" };
  }

  // Strip control characters so the name cannot break the subject header.
  const safeName = input.name.replace(/[\r\n\t]+/g, " ");

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: FROM,
      to,
      replyTo: input.email,
      subject: `Contacto Arcade Vault — ${safeName}`,
      text: `Nombre: ${input.name}\nCorreo: ${input.email}\n\n${input.message}`,
    });
    if (error) {
      console.error("Contact form: Resend rejected the email:", error.name);
      return { status: "error" };
    }
  } catch {
    console.error("Contact form: Resend request failed");
    return { status: "error" };
  }

  return { status: "success", name: input.name };
}
