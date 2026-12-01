# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Arcade Vault: online game platform where players compete for points. MVP visual con datos mock (sin backend ni juegos reales).

Rutas: `/` (home, SPEC 02), `/biblioteca`, `/juegos/[id]`, `/jugar/[id]` (reproductor placeholder), `/acceso`, `/salon`, `/sobre-nosotros` (About + contacto, SPEC 03).
Specs en `specs/` (01 MVP visual, 02 home, 03 sobre nosotros y contacto con Resend). Las tres están **Implementadas**. Referencias de diseño en `references/` (`home.jsx`, `about.jsx`, `nav.jsx`, `styles.css`, `arcade-vault-standalone.html`).

## Contact form (SPEC 03)

- El formulario de `/sobre-nosotros` envía correo con Resend desde la Server Action `sendContactMessage` (`app/actions/contact.ts`). Solo `components/about/contact-form.tsx` es Client Component.
- Validación compartida cliente/servidor en `lib/contact.ts` (`validateContact`, `CONTACT_LIMITS`). El honeypot es el campo `website`.
- Variables de entorno en `.env.local` (ignorado por git; plantilla en `.env.example`): `RESEND_API_KEY` y `CONTACT_TO_EMAIL`. Nunca importar `resend` ni leer la clave desde un Client Component.
- Remitente fijo `onboarding@resend.dev`: Resend solo entrega al correo dueño de la cuenta. Un dominio propio verificado queda para otra spec.
- Fuera de alcance, pendiente de specs propias: rate limit o CAPTCHA, guardar mensajes, correo de confirmación al visitante, plantillas React Email.

## Skills

- `/spec` and `/spec-impl` from `Klerith/fernando-skills` (installed with `npx skills@latest add Klerith/fernando-skills`)
- `/frontend-design` from `anthropics/skills` (installed with `npx skills add https://github.com/anthropics/skills --skill frontend-design`)

Use allways /frontend-design for design user interfaces and user experience decisions.

## Stack and caveats

- Next.js 16.4.6, React 19.3.0, TypeScript, Tailwind CSS 4 (via `@tailwindcss/turbopack`), App Router (`app/`).
- This Next.js version has breaking changes versus common training data. Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (`01-app`, `02-pages`, `03-architecture`, `04-community`) and heed deprecation notices. This rule comes from `AGENTS.md`, which `next dev` re-creates automatically.
