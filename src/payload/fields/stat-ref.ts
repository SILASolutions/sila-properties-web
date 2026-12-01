import type { RelationshipField, UploadField } from 'payload'

/**
 * A figure, defined once in Stats and shown wherever it's referenced (CLAUDE.md content rule 2).
 */
export function statRef(name = 'stat', options: { required?: boolean } = {}): RelationshipField {
  return {
    name,
    type: 'relationship',
    relationTo: 'stats',
    required: options.required ?? true,
    admin: { description: 'Figures live in Stats, so one change updates every page.' },
  }
}

/**
 * An image from the media library. Its alt text is required and per language (on Media).
 * Optional by default: an empty slot shows the reference's placeholder frame (its halftone
 * pattern), as the reference does until a photo is supplied (ADR-0008).
 */
export function mediaField(name = 'image', options: { required?: boolean } = {}): UploadField {
  return {
    name,
    type: 'upload',
    relationTo: 'media',
    required: options.required ?? false,
    admin: { description: 'Until a photo is chosen, an empty placeholder frame shows here.' },
  }
}
