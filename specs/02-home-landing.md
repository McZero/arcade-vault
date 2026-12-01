# SPEC 02 — Home (landing) de Arcade Vault

> **Status:** Implementado
> **Depends on:** SPEC 01 (navbar, footer, `lib/games.ts`, tema en `app/globals.css`)
> **Date:** 2026-11-27
> **Objective:** Implementar en `/` el home de la referencia `references/home.jsx` (hero, por qué, juegos, stats, actividad, precios y CTA final) sin la sección "Acerca de", moviendo la biblioteca a `/biblioteca`.

## Por qué existe esta spec

La referencia original citada (`references/templates/Arcade Vault.html`) ya no existe en el working tree. Las fuentes vigentes son `references/home.jsx` (contenido y estructura), `references/styles.css` (estilos, bloque `HOME PAGE` desde la línea 930, más `ACTIVITY` y `PRICING` desde la 1621) y `references/arcade-vault-standalone.html` (render de consulta). `references/nav.jsx` define la navegación con el link "Inicio". `references/about.jsx` queda **fuera de alcance**.

Hoy `/` es la biblioteca (SPEC 01). Esta spec libera `/` para el home y reubica la biblioteca.

## Scope

**In:**

- Nueva ruta `/` con el home: hero (eyebrow, título de 3 líneas, subtítulo, 2 CTAs, indicador "DESLIZA", 8 siluetas pixel flotantes), sección "¿POR QUÉ ARCADE VAULT?" (4 feature cards con ícono SVG), "JUEGOS DISPONIBLES AHORA" (6 mini-cards + botón "VER TODOS LOS JUEGOS →"), banda de stats (3 bloques), "ACTIVIDAD EN VIVO" (ticker de 7 filas + top 5 jugadores), "PRECIOS" (tarjeta de plan único + 3 preguntas frecuentes) y CTA final.
- Animación de aparición al hacer scroll (clase `.reveal` → `.in` con `IntersectionObserver`).
- Mover la biblioteca de `/` a `/biblioteca` (mismo componente `Library`, sin cambios de diseño).
- Navbar: agregar el link "Inicio" (`/`) antes de "Biblioteca" en escritorio y en el panel móvil; "Biblioteca" pasa a `/biblioteca`; el logo sigue apuntando a `/`.
- Actualizar los links que hoy apuntan a `/` esperando la biblioteca (ver "Estructura de archivos").
- Portar a `app/globals.css` el CSS del home desde `references/styles.css` (sin ninguna clase `.about-*`, `.contact-*` ni `.highlight-*`).
- Datos del home como constantes tipadas fijas e idénticas a la referencia.

**Out of scope (para otras specs):**

- Sección y ruta "Acerca de" / contacto (`references/about.jsx`) y su link en la navbar.
- Datos reales o derivados para actividad, top jugadores y stats; todo es texto fijo ("hace 2 min", "12+ JUEGOS").
- Planes de pago o precios reales; el plan "$0 / SIEMPRE" es contenido estático.
- Cambios de diseño en biblioteca, detalle, reproductor, acceso o salón.
- Variantes de tema (`Theme variants`) y panel de tweaks de la referencia.
- Tests automatizados (el repo no tiene framework).

## Data model

Sin estructuras persistentes nuevas ni claves de `localStorage`. Solo constantes de presentación:

```ts
// lib/home.ts
export type NeonColor = "cyan" | "magenta" | "yellow" | "green";

export interface Feature { icon: "GAMEPAD" | "FREE" | "TROPHY" | "ROCKET"; title: string; desc: string; color: NeonColor }
export interface Stat { n: string; unit: string; sub: string }
export interface ActivityRow { player: string; game: string; score: number; when: string; color: NeonColor }
export interface TopPlayer { rank: number; player: string; score: number }
export interface FaqItem { q: string; a: string }

export const FEATURES: Feature[];       // 4 items, texto de home.jsx
export const STATS: Stat[];             // 3 items: 12+ / MILES / GLOBAL
export const ACTIVITY: ActivityRow[];   // 7 items
export const TOP_PLAYERS: TopPlayer[];  // 5 items
export const PRICING_BENEFITS: string[]; // 6 items
export const FAQ: FaqItem[];            // 3 items
```

Las mini-cards usan `GAMES.slice(0, 6)` de `lib/games.ts` (ya existente). Formato numérico con `toLocaleString("es-ES")`.

## Estructura de archivos

```
app/
  page.tsx                (reemplazar: home; ya no renderiza Library)
  biblioteca/page.tsx     (nuevo: renderiza Library)
  globals.css             (modificar: agregar bloque del home)
components/
  home/
    hero.tsx              (silhouettes + hero, server)
    feature-icon.tsx      (server)
    games-preview.tsx     (mini-cards, usa next/link)
    activity.tsx          (ticker + top players)
    pricing.tsx           (plan + FAQ)
    reveal.tsx            (client: IntersectionObserver para .reveal)
  nav.tsx                 (modificar: link Inicio, Biblioteca → /biblioteca)
  game-detail.tsx         (modificar: "VOLVER AL VAULT" → /biblioteca)
  game-player.tsx         (modificar: "VOLVER AL VAULT" → /biblioteca)
  hall-of-fame.tsx        (modificar: botón de vuelta → /biblioteca)
  auth-form.tsx           (sin cambios: login e invitado siguen redirigiendo a `/`)
lib/
  home.ts                 (nuevo)
```

Los nombres son decisión de esta spec; si el implementador necesita otro corte, debe justificarlo en el PR. Solo `reveal.tsx` es Client Component; el resto del home es Server Component.

## Implementation plan

0. Leer en `node_modules/next/dist/docs/01-app` lo relevante a Server vs Client Components, `next/link` y metadata. Invocar `/frontend-design` según `CLAUDE.md` para validar fidelidad visual contra la referencia. Sin código.
1. Mover la biblioteca: crear `app/biblioteca/page.tsx` con `<Library />` y actualizar en `components/nav.tsx` el href y el estado activo (`/biblioteca`, `/juegos/*`, `/jugar/*`); actualizar los links "VOLVER AL VAULT" en `game-detail.tsx`, `game-player.tsx` y `hall-of-fame.tsx`. `app/page.tsx` queda temporalmente apuntando a `/biblioteca` vía contenido mínimo. Verificar: `/biblioteca` renderiza la biblioteca y todos los flujos de SPEC 01 siguen navegando bien.
2. Portar el CSS del home al final de `app/globals.css` desde `references/styles.css` (bloques `HOME PAGE`, `ACTIVITY`, `PRICING`, keyframes y reglas responsive asociadas como `bounce`, `.reveal`/`.in`). No copiar clases `about`/`contact`/`highlight`. Verificar: `npm run build` pasa y las otras pantallas no cambian.
3. Crear `lib/home.ts` con las constantes tal como están en `references/home.jsx`.
4. Crear `components/home/feature-icon.tsx`, `hero.tsx` (silhouettes + hero) y `reveal.tsx`; montar el hero en `app/page.tsx`. CTAs: "▶ EXPLORAR JUEGOS" → `/biblioteca`, "✦ CREAR CUENTA" → `/acceso`. Verificar: hero visible en `/`.
5. Agregar secciones 01 y 02: feature cards y `games-preview.tsx` (6 mini-cards → `/juegos/[id]`, botón → `/biblioteca`).
6. Agregar banda de stats, `activity.tsx` ("VER SALÓN →" → `/salon`) y `pricing.tsx` ("EMPEZAR GRATIS →" → `/acceso`), y CTA final ("INSERTAR MONEDA →" → `/biblioteca`). Envolver las secciones con `.reveal` mediante `reveal.tsx`.
7. Navbar: agregar link "Inicio" (activo solo en `/`) en la barra y en el panel móvil, sin link "Acerca de". Verificar activo en cada ruta.
8. Limpieza: quitar imports sin uso, correr `npm run lint` y `npm run build`, y comparar visualmente con `references/arcade-vault-standalone.html` a 1440 px y 375 px.

## Acceptance criteria

- [x] `npm run lint` termina sin errores ni warnings.
- [x] `npm run build` termina sin errores.
- [x] `/` muestra el home y no la biblioteca; `/biblioteca` muestra la biblioteca de SPEC 01 con sus 8 tarjetas y filtros funcionando.
- [x] El hero muestra "▸ INSERTA UNA MONEDA_", las 3 líneas "EL ARCADE / CLÁSICO ESTÁ / DE VUELTA", los botones "▶ EXPLORAR JUEGOS" y "✦ CREAR CUENTA", "DESLIZA ▼" y 8 siluetas animadas.
- [x] Existen las secciones "// 01 ¿POR QUÉ ARCADE VAULT?" con 4 cards, "// 02 JUEGOS DISPONIBLES AHORA" con exactamente 6 mini-cards, "// 03 ACTIVIDAD EN VIVO" con 7 filas de ticker y 5 de top jugadores, y "// 04 PRECIOS" con 6 beneficios y 3 preguntas.
- [x] La banda de stats muestra "12+ JUEGOS", "MILES DE PARTIDAS" y "GLOBAL RANKING".
- [x] Ninguna parte del home menciona "ACERCA DE", ni existe ruta `/about`, ni link "Acerca de" en la navbar.
- [x] Click en una mini-card navega a `/juegos/[id]` del juego correcto.
- [x] "EXPLORAR JUEGOS", "VER TODOS LOS JUEGOS →" e "INSERTAR MONEDA →" navegan a `/biblioteca`; "CREAR CUENTA" y "EMPEZAR GRATIS →" a `/acceso`; "VER SALÓN →" a `/salon`.
- [x] Las secciones con `.reveal` empiezan ocultas y reciben la clase `in` al entrar en pantalla al hacer scroll; no hay error de hidratación en consola.
- [x] La navbar muestra "Inicio", "Biblioteca" y "Salón de la Fama"; "Inicio" está activo solo en `/`, "Biblioteca" en `/biblioteca`, `/juegos/*` y `/jugar/*`, y "Salón de la Fama" en `/salon`. El panel móvil incluye los mismos links.
- [x] Los botones "VOLVER AL VAULT" del detalle, del reproductor y del salón llevan a `/biblioteca`.
- [x] Todas las rutas de SPEC 01 (`/biblioteca`, `/juegos/bloque-buster`, `/jugar/bloque-buster`, `/acceso`, `/salon`) renderizan sin errores en consola y sin cambios visuales.
- [x] A 375 px de ancho no hay scroll horizontal; feature-grid pasa a 1 columna, mini-rail a 2, stats y activity a 1 columna, y pricing a 1 columna.
- [x] La apariencia del home coincide visualmente con `references/arcade-vault-standalone.html` (mismas clases, mismo texto, sin la sección Acerca de).

## Decisions

- **Sí:** biblioteca en `/biblioteca` y home en `/`. Coincide con la navegación de la referencia (Inicio, Biblioteca, Salón) y hace del home la raíz del sitio. **No:** home en `/inicio`; deja la raíz sin landing.
- **Sí:** copiar el CSS del home a `app/globals.css`. Mantiene una sola hoja global como en SPEC 01. **No:** `home.css` aparte.
- **Sí:** datos fijos idénticos a la referencia en `lib/home.ts`. No hay backend y evita lógica extra. **No:** derivar actividad y top de `seededScores`; se aparta del texto de la referencia.
- **Sí:** home como Server Components, con solo `reveal.tsx` como cliente. Menos JavaScript enviado. **No:** marcar toda la página como `"use client"`.
- **Sí:** el login y el invitado siguen redirigiendo a `/` (ahora el home). **No:** cambiarlo a `/biblioteca`; no se pidió.
- **Sí:** el stat "12+ JUEGOS" se mantiene aunque `GAMES` tenga 8; es copy de marketing de la referencia ("Y CONTANDO").
- **Sí:** el link "Acerca de" y su ruta quedan fuera, por pedido explícito.

## Risks

| Riesgo                                                                    | Mitigación                                                                                                                   |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `references/templates/` borrado; la referencia vive en otra ruta          | Esta spec fija `references/home.jsx`, `references/styles.css` y `references/arcade-vault-standalone.html` como fuente única. |
| Cambiar la ruta de la biblioteca deja links `/` rotos de sentido          | Paso 1 lista cada archivo afectado y los criterios verifican los tres botones "VOLVER AL VAULT".                             |
| Copiar CSS en bloque arrastra reglas de `about` o de variantes de tema    | El paso 2 prohíbe esas clases; revisar el diff de `globals.css`.                                                             |
| `.reveal` oculta contenido si el JS falla o tarda                         | El estado inicial depende de `.reveal` y `reveal.tsx`; verificar en recarga fría que las secciones aparecen al hacer scroll. |
| `IntersectionObserver` observa elementos antes del montaje o tras navegar | Observar dentro de `useEffect` y desconectar en el cleanup.                                                                  |
| Next 16.4.6 con cambios incompatibles                                     | El paso 0 obliga a leer `node_modules/next/dist/docs/` antes de escribir código.                                             |

## What is **not** in this spec

- Sección, ruta y navegación "Acerca de" / contacto.
- Datos reales, derivados o en vivo para actividad, ranking y stats.
- Pagos, planes reales o registro real.
- Cambios de diseño en las pantallas de SPEC 01.
- Variantes de tema y panel de tweaks.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
