Este directorio contiene los reportes generados automáticamente al ejecutar las pruebas.

Archivos generados:
  - summary.json     → Resumen completo con todas las métricas (generado por handleSummary)
  - report.html      → Reporte visual HTML (generado con --out web-dashboard)

Para generar el reporte HTML ejecuta:
  k6 run --out web-dashboard=reports/report.html scripts/login_load_test.js
