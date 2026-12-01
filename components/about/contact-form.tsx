"use client";

import { useState } from "react";
import { CONTACT_LIMITS, validateContact } from "@/lib/contact";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [shake, setShake] = useState(false);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateContact(form)) {
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }
    // Step 5 wires this form to the sendContactMessage Server Action.
  };

  return (
    <form
      className={"contact-form" + (shake ? " shake" : "")}
      onSubmit={onSubmit}
      noValidate
    >
      <div className="field">
        <label htmlFor="contact-name">NOMBRE</label>
        <input
          id="contact-name"
          name="name"
          value={form.name}
          maxLength={CONTACT_LIMITS.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="px_kai"
          autoComplete="name"
        />
      </div>
      <div className="field">
        <label htmlFor="contact-email">CORREO ELECTRÓNICO</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          value={form.email}
          maxLength={CONTACT_LIMITS.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="jugador@vault.gg"
          autoComplete="email"
        />
      </div>
      <div className="field">
        <label htmlFor="contact-message">MENSAJE</label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          value={form.message}
          maxLength={CONTACT_LIMITS.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Cuéntanos qué tienes en mente…"
        ></textarea>
      </div>
      <button
        className="btn xl press"
        type="submit"
        style={{ width: "100%" }}
      >
        ▶ ENVIAR MENSAJE
      </button>
    </form>
  );
}
