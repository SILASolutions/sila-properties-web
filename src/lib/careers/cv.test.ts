import { describe, expect, it } from 'vitest'

import { minimalPdf } from '../../../tests/fixtures/minimal-pdf'
import { checkCv, checkCvFile, cvKind, MAX_CV_BYTES } from './cv'

const PDF = 'application/pdf'
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const bytes = (text: string) => new TextEncoder().encode(text)

describe('cvKind', () => {
  it('needs the name and the declared type to agree', () => {
    expect(cvKind('Asha CV.PDF', PDF)).toBe('pdf')
    expect(cvKind('cv.docx', DOCX)).toBe('docx')
    expect(cvKind('cv.pdf', DOCX)).toBeNull()
    expect(cvKind('cv.doc', 'application/msword')).toBeNull()
    expect(cvKind('cv.exe', PDF)).toBeNull()
  })
})

describe('checkCvFile', () => {
  it('asks for a file, of 5 MB or less, that is a PDF or DOCX', () => {
    expect(checkCvFile(null)).toBe('cvRequired')
    expect(checkCvFile({ name: 'cv.pdf', type: PDF, size: 0 })).toBe('cvRequired')
    expect(checkCvFile({ name: 'cv.pdf', type: PDF, size: MAX_CV_BYTES + 1 })).toBe('cvSize')
    expect(checkCvFile({ name: 'cv.png', type: 'image/png', size: 10 })).toBe('cvType')
    expect(checkCvFile({ name: 'cv.pdf', type: PDF, size: MAX_CV_BYTES })).toBeNull()
  })
})

describe('checkCv', () => {
  it('reads the file’s own first bytes, so a renamed file is refused', () => {
    const file = (name: string, type: string) => ({ name, type, size: 100 })
    expect(checkCv(file('cv.pdf', PDF), minimalPdf())).toBeNull()
    // A PDF's header without its cross-reference table and end marker is a broken file.
    expect(checkCv(file('cv.pdf', PDF), bytes('%PDF-1.7 …'))).toBe('cvType')
    expect(checkCv(file('cv.pdf', PDF), bytes('MZ\u0090\u0000 not a pdf'))).toBe('cvType')
    expect(checkCv(file('cv.docx', DOCX), bytes('PK\u0003\u0004…word/document.xml…'))).toBeNull()
    // Any ZIP isn't a Word file.
    expect(checkCv(file('cv.docx', DOCX), bytes('PK\u0003\u0004…photos/a.jpg…'))).toBe('cvType')
  })
})
