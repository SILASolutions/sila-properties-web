'use client'

import { useState } from 'react'

type MapLoaderProps = {
  embedUrl: string | null
  /** The pin's name ("SILA Properties, Worli"). */
  place: string
  /** The button that loads the map ("Show the map"). */
  show: string
  /** The map's name for screen readers. */
  title: string
}

/**
 * The map's frame (layout.css `.ofm-m`): until asked, the lattice with the pin and its name, as
 * the design draws it, and a button. Nothing from Google loads before the visitor asks, so no
 * third party sets cookies unasked (BLUEPRINT §10).
 */
export function MapLoader({ embedUrl, place, show, title }: MapLoaderProps) {
  const [loaded, setLoaded] = useState(false)
  return (
    <div className="ofm-m" data-snap-ignore="">
      {loaded && embedUrl ? (
        <iframe
          src={embedUrl}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="ofm-p">
          <span className="ofm-pin" aria-hidden="true" />
          <p className="cap">{place}</p>
          {embedUrl ? (
            <button type="button" className="al" onClick={() => setLoaded(true)}>
              {show}
            </button>
          ) : null}
        </div>
      )}
    </div>
  )
}
