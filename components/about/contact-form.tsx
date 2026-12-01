"use client";

import { useActionState, useState } from "react";
import { sendContactMessage } from "@/app/actions/contact";
import {
  CONTACT_LIMITS,
  validateContact,
  type ContactState,
} from "@/lib/contact";

const IDLE: ContactState = { status: "idle" };

export default function ContactForm() {
  // Changing the key remounts the form: empty fields and idle state.
  const [resetKey, setResetKey] = useState(0);
  return (
    <ContactFormInner
      key={resetKey}
      onReset={() => setResetKey((k) => k + 1)}
    />
  );
}

function ContactFormInner({ onReset }: { onReset: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [shake, setShake] = useState(false);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 400);
  };

  const [state, formAction, pending] = useActionState(
    async (prev: ContactState, formData: FormData) => {
      const next = await sendContactMessage(prev, formData);
      if (next.status === "invalid") triggerShake();
      return next;
    },
    IDLE,
  );

  const submit = (formData: FormData) => {
    if (!validateContact(form)) {
      triggerShake();
      return;
    }
    formAction(formData);
  };

  if (state.status === "success") {
    return (
      <div className="contact-form">
        <div className="terminal-success">
          <div className="term-bar">
            <span className="dot r"></span>
            <span className="dot y"></span>
            <span className="dot g"></span>
            <span className="term-title">VAULT-OS // TERMINAL</span>
          </div>
          <div className="term-body" role="status">
            <div className="line">
              <span className="prompt">vault@arcade:~$</span> ./send_message
              --to=team
            </div>
            <div className="line dim">[OK] Conectando con servidor…</div>
            <div className="line dim">[OK] Validando contenido…</div>
            <div className="line dim">[OK] Transmitiendo paquete…</div>
            <div className="line success">
              &gt; MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS,{" "}
              {state.name.toUpperCase()}.<span className="caret">_</span>
            </div>
            <div style={{ marginTop: 18 }}>
              <button className="btn ghost" type="button" onClick={onReset}>
                ENVIAR OTRO MENSAJE
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      className={"contact-form" + (shake ? " shake" : "")}
      action={submit}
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

      {/* Honeypot: hidden from people, filled by bots. */}
      <div className="hp-field" aria-hidden="true">
        <label htmlFor="contact-website">NO COMPLETAR</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      {state.status === "error" && (
        <p className="contact-error" role="alert">
          &gt; ERROR: no pudimos enviar tu mensaje. Revisa tu conexión e
          inténtalo de nuevo en unos minutos.
        </p>
      )}

      <button
        className="btn xl press"
        type="submit"
        style={{ width: "100%" }}
        disabled={pending}
      >
        {pending ? "ENVIANDO…" : "▶ ENVIAR MENSAJE"}
      </button>
    </form>
  );
}
