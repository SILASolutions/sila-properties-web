'use client'

import { useState } from 'react'

import type { SectionInfo } from './protocol'

/**
 * The page's sections in the panel (ADR-0027): click one to go to it on the page; drag one, or
 * press Alt with the up or down arrow, to move it. Numbered, as the brand marks steps where no
 * icon fits (ADR-0025).
 */
type Props = {
  sections: readonly SectionInfo[]
  selected: number | null
  onJump: (index: number) => void
  onMove: (from: number, to: number) => void
  /** Sections with notes still open, by id (ADR-0027). */
  notes?: ReadonlyMap<string, number>
}

export function SectionList({ sections, selected, onJump, onMove, notes }: Props) {
  const [dragging, setDragging] = useState<number | null>(null)
  // Where a dragged section would land: before this place.
  const [over, setOver] = useState<number | null>(null)

  if (!sections.length)
    return (
      <p className="sila-ve-side__note">
        No sections yet. “Add a section at the end”, below, adds the first.
      </p>
    )

  const drop = (to: number) => {
    if (dragging !== null && to !== dragging && to !== dragging + 1)
      onMove(dragging, to > dragging ? to - 1 : to)
    setDragging(null)
    setOver(null)
  }

  return (
    <ol className="sila-ve-sections" aria-label="Sections, top to bottom">
      {sections.map((section, i) => {
        const open = notes?.get(section.id) ?? 0
        return (
          <li
            key={section.id}
            draggable
            data-over={
              over === i
                ? 'before'
                : over === i + 1 && i === sections.length - 1
                  ? 'after'
                  : undefined
            }
            data-dragging={dragging === i || undefined}
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = 'move'
              e.dataTransfer.setData('text/plain', section.name)
              setDragging(i)
            }}
            onDragOver={(e) => {
              if (dragging === null) return
              e.preventDefault()
              const box = e.currentTarget.getBoundingClientRect()
              setOver(e.clientY < box.top + box.height / 2 ? i : i + 1)
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null)
            }}
            onDrop={(e) => {
              e.preventDefault()
              drop(over ?? i)
            }}
            onDragEnd={() => {
              setDragging(null)
              setOver(null)
            }}
          >
            <button
              type="button"
              aria-current={selected === i || undefined}
              title="Click to go to it. Drag, or press Alt and an arrow key, to move it."
              onClick={() => onJump(i)}
              onKeyDown={(e) => {
                if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return
                e.preventDefault()
                const to = e.key === 'ArrowUp' ? i - 1 : i + 1
                if (to < 0 || to >= sections.length) return
                onMove(i, to)
                // The moved section keeps the keyboard.
                const list = e.currentTarget.closest('ol')
                window.requestAnimationFrame(() =>
                  list?.querySelectorAll<HTMLButtonElement>('li > button')[to]?.focus(),
                )
              }}
            >
              <span className="sila-ve-sections__n">{String(i + 1).padStart(2, '0')}</span>
              <span className="sila-ve-sections__name">{section.name}</span>
              {open ? (
                <span className="sila-ve-sections__notes">
                  {open} {open === 1 ? 'note' : 'notes'}
                </span>
              ) : null}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
