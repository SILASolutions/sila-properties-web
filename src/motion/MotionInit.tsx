'use client'

import { useServerInsertedHTML } from 'next/navigation'
import { useState } from 'react'

import { MOTION_INIT_SCRIPT } from './motion-init'

/**
 * Writes the motion init script into the server's HTML, just before `</head>`, so it runs before
 * the first paint. Next's server-inserted HTML rather than a <script> element: React never
 * creates the script on the client. A document React renders from scratch (Next's shell for a
 * `notFound()` page) has no tier marks, and MotionProvider then starts on the off tier.
 */
export function MotionInit() {
  // Next asks for inserted HTML on every flush; the script goes into the first one only.
  const [once] = useState(() => {
    let done = false
    return function initScript() {
      if (done) return null
      done = true
      return <script dangerouslySetInnerHTML={{ __html: MOTION_INIT_SCRIPT }} />
    }
  })
  useServerInsertedHTML(once)
  return null
}
