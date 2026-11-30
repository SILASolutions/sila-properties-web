import type { CDPSession } from '@playwright/test'

/**
 * Heap snapshot summary for leak tests. Plain heap-usage numbers move with JIT code and garbage
 * the browser hasn't compacted yet; a snapshot forces a full collection and counts what is
 * actually alive, including DOM that has been removed from the page but is still referenced.
 */
export type HeapSummary = {
  /** DOM elements no longer in the document but still referenced. */
  detachedElements: number
  /** Self size of everything alive except compiled code, in bytes. */
  liveBytes: number
}

type Snapshot = {
  snapshot: {
    meta: { node_fields: string[]; node_types: [string[]] }
  }
  nodes: number[]
  strings: string[]
}

export async function summariseHeap(cdp: CDPSession): Promise<HeapSummary> {
  for (let i = 0; i < 3; i++) await cdp.send('HeapProfiler.collectGarbage')
  const chunks: string[] = []
  const collect = (event: { chunk: string }) => chunks.push(event.chunk)
  cdp.on('HeapProfiler.addHeapSnapshotChunk', collect)
  await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false })
  cdp.off('HeapProfiler.addHeapSnapshotChunk', collect)
  const snap = JSON.parse(chunks.join('')) as Snapshot

  const fields = snap.snapshot.meta.node_fields
  const types = snap.snapshot.meta.node_types[0]
  const stride = fields.length
  const type = fields.indexOf('type')
  const name = fields.indexOf('name')
  const size = fields.indexOf('self_size')
  const detachedness = fields.indexOf('detachedness')

  let detachedElements = 0
  let liveBytes = 0
  for (let o = 0; o < snap.nodes.length; o += stride) {
    if (types[snap.nodes[o + type]!] !== 'code') liveBytes += snap.nodes[o + size]!
    const isElement = /^(HTML|SVG)\w*Element$/.test(snap.strings[snap.nodes[o + name]!] ?? '')
    if (isElement && detachedness >= 0 && snap.nodes[o + detachedness] === 2) detachedElements++
  }
  return { detachedElements, liveBytes }
}
