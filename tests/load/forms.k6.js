// The enquiry endpoint under load (M13): 50 requests a second for 2 minutes. See README.md.
//   k6 run -e BASE_URL=http://localhost:3002 -e FORM_ID=1 tests/load/forms.k6.js
import { check } from 'k6'
import http from 'k6/http'

// A 429 is the rate limit doing its job (README.md): only other answers count as failed. Behind
// Vercel almost every request gets one, as all come from one address.
http.setResponseCallback(http.expectedStatuses(200, 429))

const BASE = __ENV.BASE_URL || 'http://localhost:3000'
const FORM = Number(__ENV.FORM_ID || 1)
const RATE = Number(__ENV.RATE || 50)

export const options = {
  scenarios: {
    submit: {
      executor: 'constant-arrival-rate',
      rate: RATE,
      timeUnit: '1s',
      duration: __ENV.DURATION || '2m',
      preAllocatedVUs: RATE,
      maxVUs: RATE * 4,
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1500'],
    checks: ['rate>0.99'],
  },
}

// A different documentation address per request, so the endpoint is measured rather than its rate
// limit. Only where the app sees the client's x-forwarded-for (README.md).
const ip = () => `2001:db8:${__VU.toString(16)}::${__ITER.toString(16)}`

// k6 runs the default export.
// eslint-disable-next-line import/no-default-export
export default function submit() {
  const body = JSON.stringify({
    form: FORM,
    // Cloudflare's test token: any token passes the always-pass test secret (README.md).
    token: 'XXXX.DUMMY.TOKEN.XXXX',
    page: `${BASE}/contact`,
    locale: 'en',
    data: {
      name: 'Load Test',
      email: `load-${__VU}-${__ITER}@load.example.test`,
      company: 'k6',
      division: 'facilities',
      message: 'A load test. Please ignore.',
      consent: true,
    },
  })
  const response = http.post(`${BASE}/api/forms/submit`, body, {
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip() },
  })
  check(response, {
    // 429 is the limit doing its job where every request comes from one address (Vercel).
    'stored, or refused by the rate limit': (r) => r.status === 200 || r.status === 429,
  })
}
