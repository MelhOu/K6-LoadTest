import http from 'k6/http';
import { check } from 'k6';

// Smoke test: 1 usuario, 1 iteración — valida que el endpoint responde
export const options = {
  vus: 1,
  iterations: 1,
};

export default function () {
  const payload = JSON.stringify({
    username: 'johnd',
    password: 'm38rmF$',
  });

  const params = {
    headers: { 'Content-Type': 'application/json' },
    timeout: '60s',
  };

  const res = http.post('https://fakestoreapi.com/auth/login', payload, params);

  check(res, {
    'smoke - status 200':           (r) => r.status === 200,
    'smoke - token presente':       (r) => r.json('token') !== undefined,
    'smoke - respuesta < 1.5s':     (r) => r.timings.duration < 1500,
  });

  console.log(`Status: ${res.status}`);
  console.log(`Token: ${res.json('token')}`);
  console.log(`Duración: ${res.timings.duration} ms`);
}
