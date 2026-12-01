## Arcade Vault

Es una plataforma para jugar online y competir por la mayor cantidad de puntos.

## Estado del proyecto

MVP visual con datos mock (sin backend ni juegos reales). Specs en `specs/`:

| Spec | Contenido                                                   | Estado      |
| ---- | ----------------------------------------------------------- | ----------- |
| 01   | MVP visual: biblioteca, detalle, reproductor, acceso, salón | Implementado |
| 02   | Home (landing) en `/`                                       | Implementado |
| 03   | Sobre nosotros y contacto con Resend                        | Implementado |

Rutas: `/`, `/biblioteca`, `/juegos/[id]`, `/jugar/[id]`, `/acceso`, `/salon`, `/sobre-nosotros`.

## Commands

- `npm run dev` — iniciar servidor de desarrollo
- `npm run build` — construir para producción
- `npm run start` — servir build de producción
- `npm run lint` — ESLint (configuración plana en `eslint.config.mjs`)
- No hay un test runner configurado todavía.

## Configuración del formulario de contacto

El formulario de `/sobre-nosotros` envía correos con [Resend](https://resend.com).

1. Copia `.env.example` a `.env.local`.
2. Completa `RESEND_API_KEY` con una clave de https://resend.com/api-keys.
3. Completa `CONTACT_TO_EMAIL` con el correo que recibirá los mensajes.
4. Reinicia `npm run dev` si estaba corriendo.

El remitente es `onboarding@resend.dev`. En ese modo Resend solo entrega al correo dueño de la cuenta, por lo que `CONTACT_TO_EMAIL` debe ser ese correo. Sin las variables, el formulario muestra un mensaje de error y no envía nada. `.env.local` está ignorado por git.
