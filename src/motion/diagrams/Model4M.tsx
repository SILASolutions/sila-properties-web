import { cx } from '@/lib/cx'

export type ModelCell = { word: string; text: string }

type Model4MProps = {
  /** Four cells; the first is drawn in ink. Each word's first letter is orange. */
  cells: [ModelCell, ModelCell, ModelCell, ModelCell]
  label?: string
  className?: string
}

/** Splits off the first character as a reader sees it (safe for Devanagari conjuncts). */
const splitFirst = (word: string): [string, string] => {
  const first = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    .segment(word)
    [Symbol.iterator]()
    .next().value?.segment
  return first ? [first, word.slice(first.length)] : ['', word]
}

/** The 2 × 2 model (the reference's `.m4`): Machine, Man, Maintenance, Method. */
export function Model4M({ cells, label, className }: Model4MProps) {
  return (
    <div
      className={cx('m4', className)}
      data-fx=""
      role={label ? 'group' : undefined}
      aria-label={label}
    >
      {cells.map((cell, i) => {
        const [first, rest] = splitFirst(cell.word)
        return (
          <div key={i}>
            <p className="mm">
              <span>{first}</span>
              {rest}
            </p>
            <p className="b12 m">{cell.text}</p>
          </div>
        )
      })}
    </div>
  )
}
