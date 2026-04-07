import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { Rate, Trend } from 'k6/metrics';

// ── Métricas personalizadas ───────────────────────────────────
const errorRate = new Rate('error_rate');
const loginDuration = new Trend('login_duration', true);

// ── Datos desde CSV ───────────────────────────────────────────
const users = new SharedArray('users', function () {
  const lines = open('../data/users.csv').split('\n').slice(1).filter(l => l.trim());
  return lines.map(line => {
    const idx = line.indexOf(',');
    return { username: line.slice(0, idx).trim(), password: line.slice(idx + 1).trim() };
  });
});

// ── Configuración del escenario ───────────────────────────────
export const options = {
  scenarios: {
    load_test: {
      executor: 'constant-arrival-rate',
      rate: 20,           // 20 TPS
      timeUnit: '1s',
      duration: '1m',
      preAllocatedVUs: 30,
      maxVUs: 50,
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<1500'],   // 95% de requests < 1.5s
    error_rate: ['rate<0.03'],           // tasa de error < 3%
    http_req_failed: ['rate<0.03'],      // fallos HTTP < 3%
  },
};

// ── Escenario principal ───────────────────────────────────────
export default function () {
  const user = users[(__VU - 1) % users.length];

  const payload = JSON.stringify({
    username: user.username,
    password: user.password,
  });

  const params = {
    headers: { 'Content-Type': 'application/json' },
    timeout: '60s',
  };

  const res = http.post('https://fakestoreapi.com/auth/login', payload, params);

  // ── Validaciones ──────────────────────────────────────────
  const success = check(res, {
    'status es 200':              (r) => r.status === 200,
    'respuesta contiene token':   (r) => r.json('token') !== undefined,
    'tiempo de respuesta < 1.5s': (r) => r.timings.duration < 1500,
  });

  loginDuration.add(res.timings.duration);
  errorRate.add(!success);

  sleep(0.1);
}

// ── Resumen final en consola ──────────────────────────────────
export function handleSummary(data) {
  const passed = data.metrics.http_req_failed.values.rate < 0.03
    && data.metrics.http_req_duration.values['p(95)'] < 1500;

  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║         RESUMEN PRUEBA DE CARGA          ║');
  console.log('╚══════════════════════════════════════════╝');
  console.log(`  TPS objetivo        : 20`);
  console.log(`  Total requests      : ${data.metrics.http_reqs.values.count}`);
  console.log(`  Tasa de error       : ${(data.metrics.http_req_failed.values.rate * 100).toFixed(2)}%`);
  console.log(`  p(95) duración      : ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)} ms`);
  console.log(`  Resultado           : ${passed ? '✅ PASSED' : '❌ FAILED'}`);
  console.log('══════════════════════════════════════════\n');

  return {
    'reports/summary.json': JSON.stringify(data, null, 2),
  };
}
