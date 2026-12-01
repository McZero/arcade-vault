# SPEC 03 — Página "Sobre nosotros" y formulario de contacto con Resend

> **Status:** Implementado
> **Depends on:** SPEC 01 (navbar, tema en `app/globals.css`), SPEC 02 (`components/home/reveal.tsx`, clase `.reveal`)
> **Date:** 2026-12-01
> **Objective:** Implementar en `/sobre-nosotros` la página About + Contacto de `references/about.jsx` y enviar el mensaje del formulario por correo con Resend mediante una Server Action.

## Por qué existe esta spec

La SPEC 02 dejó fuera `references/about.jsx` y prohibió una ruta `/about`. Esta spec la introduce con la ruta `/sobre-nosotros` (decisión del usuario) y añade lo que la referencia no tiene: el envío real del mensaje. En la referencia, `onSubmit` solo muestra la pantalla de éxito; aquí debe enviar un correo.

Fuentes de diseño: `references/about.jsx` (estructura y texto), `references/styles.css` (bloque `ABOUT PAGE`, líneas 1071–1150 aprox., más `shake` y `fadeIn`), `references/nav.jsx` (link de navbar).

## Scope

**In:**

- Nueva ruta `/sobre-nosotros` con: hero "ACERCA DE ARCADE VAULT" (kicker, título, misión, 3 highlights con ícono SVG), divisor de píxeles y sección de contacto (intro con 3 tips + formulario).
- Formulario con campos NOMBRE, CORREO ELECTRÓNICO, MENSAJE y botón "▶ ENVIAR MENSAJE".
- Server Action `sendContactMessage` que valida en servidor y envía el correo con Resend.
- Estados del formulario: reposo, enviando (botón deshabilitado), éxito (terminal "VAULT-OS // TERMINAL" con "ENVIAR OTRO MENSAJE"), error de validación (animación `shake`) y error de envío (mensaje visible, datos conservados).
- Campo honeypot oculto contra bots.
- Link "Sobre nosotros" en la navbar de escritorio y en el panel móvil, con estado activo en `/sobre-nosotros`.
- Portar a `app/globals.css` el CSS `about-*`, `highlight-*`, `contact-*`, `terminal-success` y keyframes `shake`/`caret` que falten.
- Variables de entorno `RESEND_API_KEY` y `CONTACT_TO_EMAIL`, documentadas en `.env.example`.

**Out of scope (para otras specs):**

- Dominio propio verificado en Resend y remitente personalizado (se usa `onboarding@resend.dev`).
- Rate limit por IP o CAPTCHA.
- Guardar mensajes en base de datos o bandeja de administración.
- Correo de confirmación al visitante.
- Plantillas de correo con React Email; el correo es HTML/texto simple.
- Cambios de diseño en otras pantallas, variantes de tema y tests automatizados (el repo no tiene framework).
- Enlazar la página desde el footer o el home.

## Data model

Sin datos persistentes ni claves de `localStorage`. Solo tipos de la acción y variables de entorno.

```ts
// lib/contact.ts
export interface ContactInput { name: string; email: string; message: string }

export type ContactState =
  | { status: "idle" }
  | { status: "success"; name: string }
  | { status: "invalid" }   // faltan campos o el correo no es válido
  | { status: "error" };    // Resend falló o falta configuración
```

Reglas de validación (servidor): `name`, `email` y `message` con `trim()` no vacíos; `email` con formato válido; `name` ≤ 80, `email` ≤ 254 y `message` ≤ 2000 caracteres. Si el honeypot (`website`) trae valor, la acción responde `success` sin enviar nada.

Correo enviado: `from: "Arcade Vault <onboarding@resend.dev>"`, `to: CONTACT_TO_EMAIL`, `replyTo` = correo del visitante, `subject: "Contacto Arcade Vault — {name}"`, cuerpo con nombre, correo y mensaje (texto escapado).

```
# .env.example
RESEND_API_KEY=
CONTACT_TO_EMAIL=
```

## Estructura de archivos

```
app/
  sobre-nosotros/page.tsx   (nuevo: server; metadata + <AboutPage />)
  actions/contact.ts        (nuevo: "use server", sendContactMessage)
  globals.css               (modificar: bloque ABOUT PAGE)
components/
  about/
    about-hero.tsx          (server: hero + highlights + divisor)
    highlight-icon.tsx      (server: HEART / BROWSER / PLANT)
    contact-section.tsx     (server: intro + tips + <ContactForm />)
    contact-form.tsx        (client: useActionState, shake, terminal de éxito)
  nav.tsx                   (modificar: link "Sobre nosotros")
lib/
  contact.ts                (nuevo: tipos y validación compartida)
.env.example                (nuevo)
package.json                (modificar: dependencia resend)
```

Los nombres son decisión de esta spec; si el implementador necesita otro corte, debe justificarlo en el PR. Solo `contact-form.tsx` (y el `reveal.tsx` ya existente) son Client Components.

## Implementation plan

0. Leer en `node_modules/next/dist/docs/01-app` lo relevante a Server Actions, `useActionState`, formularios y metadata, y la documentación vigente del SDK `resend` (`emails.send` devuelve `{ data, error }`). Invocar `/frontend-design` según `CLAUDE.md` para validar fidelidad visual. Sin código.
1. Instalar `resend` (`npm install resend`), crear `.env.example` y confirmar que `.env*.local` está en `.gitignore`. Verificar: `npm run build` pasa.
2. Portar a `app/globals.css` el CSS de `references/styles.css` para `about-*`, `highlight-*`, `contact-*`, `terminal-success`, `.tip-led` y los keyframes `shake` y `caret` si no existen. Verificar: `npm run build` pasa y las demás pantallas no cambian.
3. Crear `app/sobre-nosotros/page.tsx`, `about-hero.tsx` y `highlight-icon.tsx` con el texto exacto de la referencia. Envolver el divisor y el contacto con `.reveal` (`reveal.tsx`). Verificar: `/sobre-nosotros` muestra hero y highlights.
4. Crear `contact-section.tsx` y `contact-form.tsx` con el formulario en reposo y la validación local (shake al enviar vacío), sin envío real aún. Verificar: tips y campos visibles; enviar vacío dispara `shake`.
5. Crear `lib/contact.ts` y `app/actions/contact.ts`: validación en servidor, honeypot, llamada a Resend y retorno de `ContactState`. Conectar con `useActionState` en `contact-form.tsx`: estado enviando, terminal de éxito con `GRACIAS, {NOMBRE}.`, mensaje de error de envío y "ENVIAR OTRO MENSAJE". Verificar: con `.env.local` configurado llega un correo real a `CONTACT_TO_EMAIL` con `Reply-To` del visitante.
6. Navbar: agregar "Sobre nosotros" en barra y panel móvil, activo con `pathname.startsWith("/sobre-nosotros")`. Verificar el activo en cada ruta.
7. Limpieza: quitar imports sin uso, correr `npm run lint` y `npm run build`, y comparar con `references/arcade-vault-standalone.html` a 1440 px y 375 px.

## Acceptance criteria

- [x] `npm run lint` termina sin errores ni warnings.
- [x] `npm run build` termina sin errores.
- [x] `/sobre-nosotros` muestra "▸ ACERCA DE", "ACERCA DE ARCADE VAULT", el texto de misión, 3 highlights, "▸ CONTACTO", "CONTÁCTANOS" y los 3 tips (`RESPUESTA EN 24-48H`, `SUGERENCIAS BIENVENIDAS`, `SIN SPAM, JAMÁS`).
- [x] La navbar y el panel móvil muestran "Sobre nosotros"; solo está activo en `/sobre-nosotros`.
- [x] Enviar el formulario con algún campo vacío no llama a Resend, aplica `shake` y no muestra la terminal de éxito.
- [x] Un correo con formato inválido es rechazado por la Server Action con estado `invalid`, aunque se salte la validación del navegador.
- [x] Con datos válidos y `.env.local` configurado, llega un correo a `CONTACT_TO_EMAIL` con asunto `Contacto Arcade Vault — {nombre}`, remitente `onboarding@resend.dev` y `Reply-To` igual al correo del visitante.
- [x] Tras enviar, se ve la terminal con `> MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS, {NOMBRE EN MAYÚSCULAS}.`; "ENVIAR OTRO MENSAJE" restablece el formulario vacío.
- [x] Durante el envío el botón queda deshabilitado, así que un doble clic no envía dos correos.
- [x] Sin `RESEND_API_KEY` o con una clave inválida, el formulario muestra un mensaje de error, conserva lo escrito y no muestra la terminal de éxito; la clave nunca aparece en el cliente ni en la respuesta.
- [x] Con el campo honeypot `website` relleno, no se envía ningún correo.
- [x] Un mensaje con más de 2000 caracteres es rechazado con estado `invalid`.
- [x] `RESEND_API_KEY` no se importa desde ningún Client Component y `.env.local` no está versionado.
- [x] A 375 px de ancho no hay scroll horizontal; `highlight-row` y `contact-grid` pasan a 1 columna.
- [x] Las rutas de SPEC 01 y SPEC 02 siguen renderizando sin errores en consola ni cambios visuales.
- [x] No hay error de hidratación en consola en `/sobre-nosotros`.

## Decisions

- **Sí:** ruta `/sobre-nosotros`, elegida por el usuario. Mantiene la convención de rutas en español. **No:** `/acerca-de`, `/acerca` ni `/about`.
- **Sí:** Server Action. Sin endpoint público extra y la API key nunca sale del servidor. **No:** Route Handler `/api/contacto`; se reconsidera si otro cliente necesita el endpoint.
- **Sí:** remitente `onboarding@resend.dev` y destinatario fijo en `CONTACT_TO_EMAIL`. No requiere dominio. Resend solo entrega a la dirección dueña de la cuenta en este modo. **No:** dominio propio; queda para otra spec.
- **Sí:** `Reply-To` = correo del visitante. Permite responder directo desde el buzón. **No:** usar el correo del visitante como `from`; Resend lo rechaza.
- **Sí:** validación en servidor más honeypot. Cubre bots simples sin dependencias. **No:** rate limit en memoria; no es fiable en entornos serverless.
- **Sí:** reemplazar `setSent` de la referencia por el estado de la acción. El éxito debe reflejar un envío real. **No:** mostrar éxito antes de que Resend responda.
- **Sí:** Server Components por defecto; solo el formulario es cliente. **No:** marcar toda la página como `"use client"` como en `about.jsx`.
- **Sí:** el link "Sobre nosotros" entra en la navbar, lo que revierte el "no" de la SPEC 02 por pedido explícito. **No:** tocar el texto de SPEC 02.

## Risks

| Riesgo                                                                         | Mitigación                                                                                                       |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `onboarding@resend.dev` solo envía al correo dueño de la cuenta de Resend      | `CONTACT_TO_EMAIL` debe ser ese correo; documentarlo en `.env.example`. Dominio propio queda para otra spec.     |
| Falta `RESEND_API_KEY` en el entorno de despliegue                             | La acción devuelve `error` sin lanzar excepción; el criterio de aceptación lo verifica.                          |
| Inyección de HTML en el cuerpo del correo                                      | Enviar el cuerpo como texto plano o escapar nombre y mensaje antes de armar el HTML.                             |
| Spam sin rate limit                                                            | Honeypot y límites de longitud; cualquier límite adicional va en otra spec.                                      |
| Next 16.4.6 con cambios incompatibles en Server Actions o `useActionState`     | El paso 0 obliga a leer `node_modules/next/dist/docs/` antes de escribir código.                                 |
| Copiar CSS en bloque arrastra reglas de variantes de tema                      | El paso 2 limita el port a `about-*`, `highlight-*`, `contact-*`, `terminal-success`, `shake` y `caret`.         |

## What is **not** in this spec

- Dominio propio o remitente personalizado en Resend.
- Rate limit, CAPTCHA o almacenamiento de mensajes.
- Correo de confirmación al visitante y plantillas con React Email.
- Cambios de diseño en pantallas de SPEC 01 y SPEC 02, variantes de tema y tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
