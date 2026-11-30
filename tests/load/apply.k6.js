// The careers endpoint under load (M13): 50 applications with a CV a second for 2 minutes.
//   k6 run -e BASE_URL=http://localhost:3002 tests/load/apply.k6.js
import { check } from 'k6'
import http from 'k6/http'

// A 429 is the rate limit doing its job (README.md): only other answers count as failed. Behind
// Vercel almost every request gets one, as all come from one address.
http.setResponseCallback(http.expectedStatuses(200, 429))

const BASE = __ENV.BASE_URL || 'http://localhost:3000'
const RATE = Number(__ENV.RATE || 50)

export const options = {
  scenarios: {
    apply: {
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
    http_req_duration: ['p(95)<2500'],
    checks: ['rate>0.99'],
  },
}

/** A small, valid one-page PDF (as tests/fixtures/minimal-pdf.ts). */
function minimalPdf() {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>',
  ]
  let pdf = '%PDF-1.4\n'
  const offsets = []
  objects.forEach((object, i) => {
    offsets.push(pdf.length)
    pdf += `${i + 1} 0 obj\n${object}\nendobj\n`
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  pdf += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return pdf
}

const CV = minimalPdf()
const ip = () => `2001:db8:a:${__VU.toString(16)}::${__ITER.toString(16)}`

// k6 runs the default export.
// eslint-disable-next-line import/no-default-export
export default function apply() {
  const response = http.post(
    `${BASE}/api/careers/apply`,
    {
      name: 'Load Test',
      email: `load-${__VU}-${__ITER}@load.example.test`,
      consent: 'on',
      locale: 'en',
      token: 'XXXX.DUMMY.TOKEN.XXXX',
      cv: http.file(CV, 'cv.pdf', 'application/pdf'),
    },
    { headers: { 'x-forwarded-for': ip() } },
  )
  check(response, {
    'stored, or refused by the rate limit': (r) => r.status === 200 || r.status === 429,
  })
}
