╔══════════════════════════════════════════════════════════════╗
║         ⚡  K6 LOAD TEST - GUÍA DE EJECUCIÓN  ⚡             ║
║              FakeStore API — Prueba de Carga Login           ║
╚══════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🔧  VERSIONES DE TECNOLOGÍAS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ✅  k6 v0.54.0 o superior
        Descarga: https://k6.io/docs/get-started/installation/
        Releases: https://github.com/grafana/k6/releases

  ✅  IntelliJ IDEA 2023.1 o superior (cualquier edición)
        Plugin requerido: Shell Script (gratuito, de JetBrains)
        Instalar desde: File → Settings → Plugins → "Shell Script"

  ✅  Sistema Operativo: Windows 10/11, macOS o Linux
  ✅  Conexión a internet (API pública: https://fakestoreapi.com)
  ✅  No se requiere Node.js ni ninguna otra dependencia

  Verificar instalación de k6:
    > k6 version
    Salida esperada: k6 v0.54.x (go...; ...)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📁  ESTRUCTURA DEL PROYECTO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  K6-LoadTest/
  ├── .idea/
  │   └── runConfigurations/
  │       ├── Smoke_Test.xml           ← Run config IntelliJ: smoke test
  │       └── Load_Test_Login.xml      ← Run config IntelliJ: carga principal
  ├── data/
  │   └── users.csv                    ← 5 usuarios parametrizados
  ├── scripts/
  │   ├── smoke_test.js                ← Validación rápida (1 petición)
  │   └── login_load_test.js           ← Prueba de carga (20 TPS, 1 min)
  ├── reports/
  │   ├── README.txt                   ← Descripción de reportes
  │   └── summary.json                 ← Generado automáticamente al ejecutar
  ├── .gitignore
  ├── readme.txt                       ← Este archivo
  └── conclusiones.txt

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🗺️  FLUJO DE LA PRUEBA (visión general)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  users.csv  ──►  login_load_test.js  ──►  POST /auth/login
      │                   │                       │
  5 usuarios         20 TPS / 1 min          fakestoreapi.com
  rotando            ~1200 requests               │
  cíclicamente            │               ◄── token JWT
                          │
                    Validaciones:
                    ✓ status 200
                    ✓ token presente
                    ✓ duración < 1500ms
                          │
                    Thresholds:
                    p(95) < 1500ms
                    error_rate < 3%
                          │
                    reports/summary.json

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🚀  OPCIÓN A — Ejecución desde terminal (CMD / PowerShell)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  PASO 1 — Instalar k6 en Windows
  ──────────────────────────────────
  Opción A (winget — recomendado, viene con Windows 10/11):
    > winget install k6 --source winget

  Opción B (Chocolatey):
    > choco install k6

  Opción C (instalador .msi — sin línea de comandos):
    1. Ir a https://github.com/grafana/k6/releases
    2. Descargar el archivo k6-v0.54.x-windows-amd64.msi
    3. Ejecutar el instalador y seguir los pasos
    4. Reiniciar la terminal

  PASO 2 — Verificar instalación
  ──────────────────────────────────
    > k6 version
    Debe mostrar: k6 v0.54.x (go...; ...)

    Si dice "k6 no se reconoce como comando":
    → Cierra y vuelve a abrir la terminal (CMD o PowerShell)
    → Si persiste, reinicia el equipo

  PASO 3 — Navegar a la raíz del proyecto
  ──────────────────────────────────────────
    > cd C:\Users\usuario\IdeaProjects\K6-LoadTest

    Verificar que estás en la carpeta correcta:
    > dir
    Debes ver las carpetas: data, scripts, reports

  PASO 4 — Ejecutar Smoke Test (RECOMENDADO PRIMERO)
  ────────────────────────────────────────────────────
    > k6 run scripts/smoke_test.js

  Resultado esperado:
    ✓ smoke - status 200
    ✓ smoke - token presente
    ✓ smoke - respuesta < 1.5s

  Si algún check falla aquí, NO ejecutes la prueba de carga.
  Verifica tu conexión a internet o espera unos minutos.

  PASO 5 — Ejecutar Prueba de Carga principal
  ────────────────────────────────────────────
    > k6 run scripts/login_load_test.js

  Duración aproximada: 1 minuto + unos segundos de inicialización.
  Al finalizar se genera reports/summary.json automáticamente.

  PASO 6 — (Opcional) Dashboard visual en tiempo real
  ─────────────────────────────────────────────────────
    > k6 run --out web-dashboard=open scripts/login_load_test.js

  Abre http://localhost:5665 en tu navegador mientras corre la prueba.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  💡  OPCIÓN B — Ejecución desde IntelliJ IDEA (recomendado)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  El proyecto ya incluye Run Configurations listas en .idea/.
  Solo necesitas:

  PRE-REQUISITO — Instalar el plugin Shell Script
  ──────────────────────────────────────────────────
    1. File → Settings → Plugins
    2. Buscar "Shell Script"
    3. Instalar (es gratuito, oficial de JetBrains)
    4. Reiniciar IntelliJ

  EJECUCIÓN
  ──────────────────────────────────────────────────
    1. Abre el proyecto K6-LoadTest en IntelliJ
    2. En la barra superior verás el dropdown de configuraciones
    3. Selecciona "Smoke Test" y presiona ▶️  (primero siempre)
    4. Selecciona "Load Test - Login" y presiona ▶️

  La salida aparece en la terminal integrada de IntelliJ.

  ALTERNATIVA — Terminal integrada de IntelliJ
  ──────────────────────────────────────────────────
  Si prefieres escribir los comandos manualmente:
    1. Abre la terminal con Alt+F12
    2. Ya estás en la raíz del proyecto automáticamente
    3. Ejecuta: k6 run scripts/smoke_test.js
    4. Ejecuta: k6 run scripts/login_load_test.js

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📊  CRITERIOS DE ACEPTACIÓN (THRESHOLDS)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Métrica                  Umbral          ¿Qué significa?
  ─────────────────────────────────────────────────────────────
  http_req_duration p(95)  < 1,500 ms      El 95% de las peticiones
                                           deben responder en < 1.5s
  error_rate               < 3%            Menos del 3% de checks fallidos
  http_req_failed          < 3%            Menos del 3% de errores HTTP

  Si todos los thresholds se cumplen → k6 termina con ✅ PASSED
  Si alguno falla → k6 termina con ❌ FAILED y exit code 99

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🐛  SOLUCIÓN DE PROBLEMAS COMUNES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ❌ "k6 no se reconoce como comando"
     → Reinicia la terminal después de instalar
     → Agrega k6 al PATH: Panel de control > Variables de entorno

  ❌ Status 400 en los requests
     → La API puede rechazar credenciales inválidas
     → Ejecuta el smoke test para confirmar qué usuario falla

  ❌ Muchos timeouts o status 0
     → fakestoreapi.com puede tener latencia alta en horas pico
     → Espera unos minutos y vuelve a intentar

  ❌ "cannot open file" al ejecutar
     → Asegúrate de ejecutar el comando DESDE la raíz del proyecto
     → El comando debe correrse desde K6-LoadTest/, no desde scripts/

  ❌ Las Run Configurations no aparecen en IntelliJ
     → Instala el plugin "Shell Script" (File → Settings → Plugins)
     → Cierra y vuelve a abrir el proyecto

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ⚡  ¡A correr la carga!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
