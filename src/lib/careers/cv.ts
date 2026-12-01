/**
 * What a CV may be (BLUEPRINT §8.2): a PDF or a Word (DOCX) file of 5 MB or less. Its name's
 * extension, its declared type and its own first bytes must all agree, so a renamed file of
 * another kind is refused. The browser runs the size and type checks too, before sending.
 */
export const MAX_CV_BYTES = 5 * 1024 * 1024

export type CvError = 'cvRequired' | 'cvType' | 'cvSize'

const KINDS = {
  pdf: { type: 'application/pdf' },
  docx: { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
} as const

export type CvKind = keyof typeof KINDS

export const CV_TYPES = Object.values(KINDS).map((kind) => kind.type)
export const CV_ACCEPT = ['.pdf', '.docx', ...CV_TYPES].join(',')

const extensionOf = (name: string) => name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? ''

/** The kind a file's name and declared type agree on, or null. */
export function cvKind(name: string, type: string): CvKind | null {
  const extension = extensionOf(name)
  if (!(extension in KINDS)) return null
  const kind = extension as CvKind
  return KINDS[kind].type === type ? kind : null
}

/** The checks the browser can make before sending. */
export function checkCvFile(
  file: { name: string; type: string; size: number } | null | undefined,
): CvError | null {
  if (!file || file.size === 0) return 'cvRequired'
  if (file.size > MAX_CV_BYTES) return 'cvSize'
  return cvKind(file.name, file.type) ? null : 'cvType'
}

/** Does the file start the way its kind does? (A DOCX is a ZIP that holds Word's parts.) */
export function looksLike(kind: CvKind, bytes: Uint8Array): boolean {
  const ascii = (from: number, length: number) =>
    String.fromCharCode(...bytes.subarray(from, from + length))
  if (kind === 'pdf') {
    if (ascii(0, 5) !== '%PDF-') return false
    // As Payload checks an upload, and every real PDF ends: a cross-reference table and the
    // end-of-file marker in the last kilobyte.
    const from = Math.max(0, bytes.length - 1024)
    const tail = ascii(from, bytes.length - from)
    return tail.includes('%%EOF') && tail.includes('xref')
  }
  if (ascii(0, 4) !== 'PK\u0003\u0004') return false
  return contains(bytes, WORD_PART)
}

/** "word/", where a DOCX keeps its parts (ZIP entry names aren't compressed). */
const WORD_PART = [0x77, 0x6f, 0x72, 0x64, 0x2f]

function contains(bytes: Uint8Array, needle: number[]) {
  outer: for (let i = 0; i <= bytes.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) if (bytes[i + j] !== needle[j]) continue outer
    return true
  }
  return false
}

/** The server's checks: the browser's, and the file's own bytes. */
export function checkCv(
  file: { name: string; type: string; size: number } | null | undefined,
  bytes: Uint8Array | null,
): CvError | null {
  const error = checkCvFile(file)
  if (error) return error
  const kind = cvKind(file!.name, file!.type)!
  return bytes && looksLike(kind, bytes) ? null : 'cvType'
}
