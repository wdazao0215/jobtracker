#!/usr/bin/env bash
# Fase 0 — Scaffolding del frontend Next.js 15 (ejecutar desde la raíz del repo)
# Requiere Node 20+. Funciona en Git Bash / WSL / Linux / macOS.
set -euo pipefail

# create-next-app no acepta directorio con archivos: se genera y se integra
npx create-next-app@15.5.23 frontend \
  --typescript --eslint --app --src-dir --tailwind \
  --import-alias "@/*" --use-npm --yes --disable-git

cd frontend

# --- Dependencias ---
npm i zustand server-only
npm i -D vitest @vitejs/plugin-react jsdom \
  @testing-library/react @testing-library/user-event @testing-library/jest-dom \
  @playwright/test

# --- Estructura FSD (exacta al enunciado) + shared/lib para la Parte 1 ---
V=src/presentation/views/jobs
mkdir -p \
  $V/components/organisms \
  $V/features/create-job/hooks $V/features/create-job/components/organisms \
  $V/features/filter-jobs/hooks $V/features/filter-jobs/components/molecules \
  $V/features/complete-job/hooks $V/features/complete-job/components/organisms \
  $V/hooks \
  $V/stores \
  src/shared/lib \
  src/core/di \
  src/app/jobs \
  e2e/pages

# Barrels vacíos (se llenan en F6)
touch $V/index.ts $V/features/create-job/index.ts $V/features/filter-jobs/index.ts $V/features/complete-job/index.ts

# --- Configs desde templates ---
cp ../scripts/templates/vitest.config.ts .
cp ../scripts/templates/playwright.config.ts .
echo "import '@testing-library/jest-dom/vitest';" > vitest.setup.ts

# --- Scripts de test en package.json ---
npm pkg set scripts.test="vitest" scripts.test:e2e="playwright test"

npx tsc --noEmit
echo "✅ Frontend scaffold listo (tsconfig ya viene con strict:true)"
