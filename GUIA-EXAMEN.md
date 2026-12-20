# Guía rápida · Examen DevOps (Pomelo)

Archivos añadidos a la rama examen:
- `progress.js` + `progress.test.mjs`: regla del proyecto (porcentaje de horas usadas) y su prueba propia.
- `Dockerfile`, `.dockerignore`: imagen local (ejecuta las pruebas al construir).
- `.github/workflows/ci-cd.yml`: cada push → pruebas + compilación + imagen Docker. Solo en `main` y solo si las pruebas pasan → despliegue a Vercel producción.
- `vercel.json`: Vercel compila con `npm test && npm run build`; el auto-deploy por Git está desactivado para que **solo** GitHub Actions publique (así un fallo impide publicar).
- `.env.example`: plantilla de variables. `mejora.patch`: la mejora visible para el video.

## 1. Repo
1. Crea un repo **público** vacío en GitHub (ej. `is505-pomelo`).
2. Descomprime este zip, y dentro:
   ```bash
   git remote set-url origin https://github.com/TU_USUARIO/is505-pomelo.git
   git checkout -b main
   git add -A && git commit -m "Configura Docker, CI/CD y prueba del porcentaje de horas"
   git push -u origin main
   ```
   (El primer push fallará en el job de despliegue hasta hacer el paso 4; es normal.)

## 2. Supabase + local
1. Supabase → New project (Free). SQL Editor → pega `supabase/migrations/20261216160958_esquema_pomelo.sql` → Run.
2. Settings → API Keys: copia **Project URL** y la **publishable key**.
3. `cp .env.example .env.local` y llena los valores.
4. `node -v` (≥ 22), `npm ci`, `npm test`, `npm run build`, `npm start` → http://localhost:3000
5. Registra una sesión. Evidencias del mismo dato:
   - Formulario/tarjeta del proyecto (cambia el %).
   - API: DevTools → Network → `PUT /api/workspace` → Response (o abre http://localhost:3000/api/workspace).
   - Supabase: Table Editor → esquema `pomelo` → tabla `sessions`.
6. Relación: `sessions.projectId` → `projects.id` (FK compuesta `(space, projectId)` → `projects(space, id)`). Cada sesión pertenece a un proyecto; un proyecto tiene muchas sesiones.

## 3. Docker
```bash
docker build -t pomelo .
docker run -d --name pomelo -p 3000:3000 --env-file .env.local pomelo
# registra un dato en http://localhost:3000
docker restart pomelo   # recarga: el dato sigue (vive en Supabase)
docker ps ; docker images pomelo
```
Usa el mismo navegador: el espacio se identifica con una cookie.

## 4. Vercel + secretos
1. Vercel (Hobby) → Add New → Project → importa el repo → Framework: Other. Environment Variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` → Deploy.
2. Vercel → Account Settings → Tokens → crea un token.
3. Obtén `orgId` y `projectId`: `npx vercel link` en la carpeta y abre `.vercel/project.json` (no se sube, está en .gitignore). O Project → Settings → General (Project ID) y Team Settings (Team ID).
4. GitHub → Settings → Secrets and variables → Actions: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.
5. Actions → re-run del último workflow → debe quedar verde y publicar.

## 5. Probar que un fallo impide publicar (captura para el informe)
En `progress.test.mjs` cambia `assert.equal(usedPercent(300, 10), 50)` por `51`, commit y push: el job **Pruebas** queda rojo y **Despliegue** aparece como *skipped*. Revierte con `git revert HEAD` y push.

## 6. Video (mejora visible)
1. Muestra la URL pública antes del cambio.
2. `git apply mejora.patch && rm mejora.patch`, `npm run build && npm start` → muestra la etiqueta “Quedan X h / Excedido por X” en cada proyecto.
3. `git add -A && git commit -m "Muestra horas restantes por proyecto" && git push`
4. `git log --oneline -1` → anota el id corto. Sigue ese commit en Actions → Vercel.
5. Abre la URL pública, recarga, registra una sesión y muestra la etiqueta cambiando.
