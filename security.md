# Objetivo

Implementar una estrategia de seguridad para dependencias npm/pnpm que mitigue ataques de supply chain (paquetes comprometidos, typosquatting, postinstall malicioso, etc.) en un proyecto Node.js / Next.js.

> **Estado**: Implementado en Workana Portfolio (monorepo pnpm + Turborepo)

---

# Requisitos generales

1. Usar `pnpm` como package manager
2. Bloquear ejecución automática de scripts de dependencias
3. Garantizar instalaciones determinísticas
4. Evitar versiones recientes (cooldown)
5. Analizar dependencias antes de integrarlas
6. Integrar validación en CI/CD

---

# 1. Configuración base segura

## 1.1 Crear `.npmrc`

```bash
# Archivo: .npmrc
ignore-scripts=true
fund=false
audit=true
audit-level=high
engine-strict=true
```

Explicación:

* `ignore-scripts=true` — evita ejecución de código arbitrario en install (principal vector de ataque) [Snyk]
* `audit=true` — habilita chequeo automático de vulnerabilidades
* `audit-level=high` — solo falla en vulnerabilidades de nivel alto
* `engine-strict=true` — rechaza paquetes deprecated

> ⚠️ **Importante**: Con `ignore-scripts=true`, los paquetes que necesitan compilar código (ej: `sharp`, `esbuild`) deben permitirse explícitamente via `onlyBuiltDependencies` en `package.json`.

---

## 1.2 Configuración en `package.json`

Para permitir builds de paquetes específicos (solo los necesarios):

```json
{
  "pnpm": {
    "onlyBuiltDependencies": ["esbuild", "sharp"]
  }
}
```

---

## 1.3 Forzar installs determinísticos

En CI y local:

```bash
pnpm install --frozen-lockfile
```

Esto evita que se instalen versiones distintas a las del lockfile.

---

# 2. Control de dependencias

## 2.1 Política de instalación

**PROHIBIDO**:

```bash
pnpm add paquete@latest
```

**OBLIGATORIO**:

1. Revisar changelog
2. Revisar repositorio (actividad, maintainers)
3. Validar que el paquete no esté abandonado
4. Esperar mínimo 3–7 días desde publicación
5. Usar versiones específicas, no `latest`

## 2.2 Reducción de superficie

* Evitar paquetes pequeños innecesarios
* Preferir librerías consolidadas con buen mantenimiento
* Evitar dependencias profundas innecesarias

Motivo: menos dependencias = menor superficie de ataque

---

# 3. Análisis automático de paquetes

## 3.1 Socket CLI

Instala y ejecuta:

```bash
pnpm dlx @socketsecurity/cli protect
```

O con token (recomendado en CI):

```bash
SOCKET_TOKEN=${{ secrets.SOCKET_TOKEN }} pnpm dlx @socketsecurity/cli protect --fail-on-high
```

Detecta:

* comportamiento sospechoso (eval, fs, network)
* typosquatting
* exfiltración de datos

> **Registro**: Ir a [socket.dev](https://socket.dev) → obtener token gratis

## 3.2 Snyk

Instala y ejecuta:

```bash
pnpm dlx snyk test
```

O con token (recomendado en CI):

```bash
SNYK_TOKEN=${{ secrets.SNYK_TOKEN }} pnpm dlx snyk test --severity-threshold=high --fail-on=upgradable
```

Detecta vulnerabilidades conocidas (CVEs).

> **Registro**: Ir a [snyk.io](https://snyk.io) → obtener token gratis

---

# 4. Control de scripts permitidos

## 4.1 Instalar @lavamoat/allow-scripts

```bash
pnpm add -Dw @lavamoat/allow-scripts
```

## 4.2 Configurar política restrictiva

Agregar en `package.json` raíz del workspace:

```json
{
  "lavamoat": {
    "allowScripts": {
      "*": false
    }
  }
}
```

Esta configuración significa:

* `"*": false` — **deny by default** (bloquea todos los scripts)
* Para permitir un script específico: `"nombre-paquete": true`

## 4.3 Verificar scripts disponibles

```bash
pnpm exec allow-scripts list
```

Muestra:

* paquetes con bin scripts permitidos
* paquetes con lifecycle scripts permitidos
* paquetes con scripts bloqueados

---

# 5. Pipeline CI/CD seguro

## 5.1 GitHub Actions (implementado)

Ubicación: `.github/workflows/security.yml`

Jobs del pipeline:

| Job | Qué hace |
|-----|-----------|
| `install` | Verifica lockfile sin cambios + `--frozen-lockfile` |
| `script-audit` | Audita scripts con allow-scripts list |
| `security-scan` | Socket + Snyk (requiere tokens en secrets) |
| `build` | lint + build |

### Secrets requeridos en GitHub:

```
Settings → Secrets and variables → Actions:
- SOCKET_TOKEN (de socket.dev)
- SNYK_TOKEN (de snyk.io)
```

### Workflow completo:

```yaml
name: Security Pipeline

on:
  push:
    branches: [master, main]
  pull_request:
    branches: [master, main]

jobs:
  install:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'pnpm'
      - name: Verify lockfile unchanged
        run: |
          git diff --name-only ${{ github.event.before }}..HEAD | grep -q "pnpm-lock.yaml" && {
            echo "ERROR: pnpm-lock.yaml was modified!"
            exit 1
          } || echo "Lockfile not modified - OK"
      - run: pnpm install --frozen-lockfile

  security-scan:
    runs-on: ubuntu-latest
    needs: install
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm dlx @socketsecurity/cli@latest protect --fail-on-high
        env:
          SOCKET_TOKEN: ${{ secrets.SOCKET_TOKEN }}
      - run: pnpm dlx snyk@latest test --severity-threshold=high
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}

  build:
    runs-on: ubuntu-latest
    needs: install
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm build
```

## 5.2 Validación de lockfile

Regla:

* Cualquier cambio en `pnpm-lock.yaml` debe ser revisado manualmente
* En PRs, el CI fallará si el lockfile cambia (protección automática)

---

# 6. Inspección manual (cuando sea necesario)

Para paquetes críticos o sospechosos:

```bash
# Descargar el paquete
pnpm pack nombre-paquete

# En Windows (PowerShell)
tar -xzf *.tgz
```

Revisar:

* scripts en package.json (preinstall, postinstall, prepare)
* uso de fs / child_process
* código ofuscado
* network calls extraños

---

# 7. Buenas prácticas adicionales

* **NO usar versiones `latest`** — usar versiones específicas o ranges probados
* **NO automatizar upgrades sin revisión** — siempre revisar changelog primero
* **Usar 2FA en npm** — protección de cuenta
* **Evitar secretos en `.env` expuestos** — no commitear .env
* **Revisar maintainers** — paquetes abandonados = riesgo
* **Monitorear alertas de seguridad** — subscribing a advisories de paquetes críticos

---

# 8. (Opcional nivel avanzado)

Implementar registry interno:

Opciones:

* Verdaccio (self-hosted, open source)
* Nexus (Sonatype)
* Artifactory (JFrog)

Objetivo:

* cachear versiones aprobadas
* evitar cambios externos inesperados
*escaneo interno de paquetes

---

# Resultado esperado

El proyecto debe:

* ✅ Instalar dependencias sin ejecutar código arbitrario (`ignore-scripts=true`)
* ✅ Evitar versiones comprometidas recientes (cooldown policy)
* ✅ Detectar comportamiento malicioso antes de integrar (Socket)
* ✅ Detectar vulnerabilidades conocidas (Snyk)
* ✅ Controlar qué scripts pueden ejecutarse (lavamoat allow-scripts)
* ✅ Garantizar reproducibilidad en todos los entornos (`--frozen-lockfile`)
* ✅ Validar lockfile en CI (protección contra cambios no autorizados)

---

# Archivos implementados

| Archivo | Propósito |
|---------|-----------|
| `.npmrc` | Configuración global de seguridad |
| `package.json` | onlyBuiltDependencies + lavamoat config |
| `.github/workflows/security.yml` | Pipeline CI/CD |
| `security.md` | Este documento |

---

# Para otros proyectos

Para replicar esta implementación:

1. Copiar `.npmrc` al proyecto
2. Copiar `.github/workflows/security.yml`
3. Ejecutar `pnpm add -Dw @lavamoat/allow-scripts`
4. Agregar `lavamoat.allowScripts` a package.json
5. Configurar secrets en GitHub: SOCKET_TOKEN, SNYK_TOKEN

---

[1]: https://snyk.io/blog/npm-security-preventing-supply-chain-attacks/ "NPM security: preventing supply chain attacks | Snyk"
[2]: https://snyk.io/fr/articles/npm-security-best-practices-shai-hulud-attack/ "NPM Security Best Practices: How to Protect Your Packages After the 2025 Shai Hulud Attack | Snyk"
