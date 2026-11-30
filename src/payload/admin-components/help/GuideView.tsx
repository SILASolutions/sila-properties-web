import type { Guide } from './guides'

/**
 * A guide, step by step, with its pictures (ADR-0023): in the Help panel beside the screen, and
 * in the help centre. A picture opens full size in a new tab.
 */
export function GuideView({ guide, size }: { guide: Guide; size: 'panel' | 'page' }) {
  // The steps are numbered through the guide, across its sections.
  const firsts = guide.sections.map((_, i) =>
    guide.sections.slice(0, i).reduce((count, s) => count + s.steps.length, 1),
  )
  return (
    <article className={`sila-guide sila-guide--${size}`}>
      <h2 className="sila-guide__title">{guide.title}</h2>
      <p className="sila-guide__summary">{guide.summary}</p>
      {guide.sections.map((section, s) => (
        <section key={section.heading} className="sila-guide__section">
          <h3 className="sila-guide__heading">{section.heading}</h3>
          <ol className="sila-guide__steps">
            {section.steps.map((step, i) => {
              const n = (firsts[s] ?? 1) + i
              const src = step.shot ? `/admin-help/${step.shot.name}.png` : null
              return (
                <li key={n} className="sila-guide__step" value={n}>
                  <p>{step.text}</p>
                  {step.tip ? (
                    <p className="sila-guide__tip">
                      <strong>Tip:</strong> {step.tip}
                    </p>
                  ) : null}
                  {src ? (
                    <a className="sila-guide__shot" href={src} target="_blank" rel="noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element -- a static screenshot in the admin, shown as taken. */}
                      <img src={src} alt={`Screenshot: ${step.text}`} loading="lazy" />
                    </a>
                  ) : null}
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </article>
  )
}
