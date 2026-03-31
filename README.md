# GJ Portfolio Monorepo

Monorepo para mi portfolio personal, construido con [pnpm](https://pnpm.io/) + [Turborepo](https://turbo.build/).

## Estructura

```
├── apps/                    # Proyectos individuales
│   ├── e-commerce_landing/  # Landing para e-commerce (Astro)
│   ├── microweb_altoimpacto/ # microweb de alto impacto visual (Astro)
│   ├── automotive_web/      # [En desarrollo]
│   ├── e-commerce_italiano/ # [En desarrollo]
│   ├── realstate_landing/   # [En desarrollo]
│   └── shopify_re_design/   # [En desarrollo]
│
├── packages/                # Código compartido
│   └── portfolio-ui/         # @gj/portfolio - Componentes reutilizables
│
├── pnpm-workspace.yaml      # Configuración de workspaces
├── turbo.json               # Configuración de Turborepo
└── package.json             # Scripts globales
```

## Tech Stack

- **Package Manager**: pnpm 10+
- **Build System**: Turborepo 2+
- **Frontend**: Astro
- **Language**: TypeScript

## Primeros pasos

```bash
# Instalar dependencias
pnpm install

# Desarrollo (todos los proyectos)
pnpm dev

# Build (todos los proyectos)
pnpm build

# Limpiar outputs
pnpm clean
```

## Proyectos

| Proyecto | Estado | Tech |
|----------|--------|------|
| e-commerce_landing | ✅ Activo | Astro |
| microweb_altoimpacto | ✅ Activo | Astro |
| automotive_web | 🔲 Por iniciar | - |
| e-commerce_italiano | 🔲 Por iniciar | - |
| realstate_landing | 🔲 Por iniciar | - |
| shopify_re_design | 🔲 Por iniciar | - |

## Paquetes Compartidos

### @gj/portfolio

Componentes UI reutilizables para los proyectos del portfolio.

```typescript
import { Button, Card } from '@gj/portfolio';
```

---

✨ Construido con ❤️ por GJ
