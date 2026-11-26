# Portfolio — Jesús Carvajal

Portfolio profesional en Next.js, TypeScript y React Three Fiber.

## Requisitos

- Node.js `26.8.1` (versión usada para esta implementación; compatible con `mise`)
- npm

## Desarrollo

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

## Validación

```bash
npm run typecheck
npm run lint
npm run build
```

## Estructura

- `src/app`: rutas, layout y estilos globales.
- `src/components/atoms`: piezas visuales pequeñas reutilizables.
- `src/components/molecules`: componentes compuestos y navegación.
- `src/features`: módulos funcionales, cada uno con componentes y datos propios.
- `src/shared`: utilidades compartidas, como las animaciones de scroll.

## Personalizar

- Actualiza `src/features/projects/data/projects.ts` con proyectos reales, descripciones, tecnologías e URLs verificadas.
- Actualiza `src/features/profile/data/profile.ts` para corregir o ajustar los datos de contacto y la presentación.
- `src/features/journey/data/journey.ts` contiene la experiencia profesional tomada de la hoja de vida.
- `public/profile-cutout.png` contiene el retrato sin fondo de la portada; `public/profile.jpeg` conserva el original.
- Los logos de tecnologías usan Devicon; los conceptos sin logo se representan con iconos de Lucide.

Las tarjetas actuales del carrusel son demostraciones ficticias y sus enlaces no están habilitados.
