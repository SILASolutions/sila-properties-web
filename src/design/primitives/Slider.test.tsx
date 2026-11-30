import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { Slider } from './Slider'

const LABELS = {
  region: 'Gallery',
  previous: 'Previous image',
  next: 'Next image',
  counter: '{current} / {total}',
}

const renderSlider = (count = 6) =>
  render(
    <Slider labels={LABELS} kind="gallery">
      {Array.from({ length: count }, (_, i) => (
        <p key={i}>{`Slide ${i + 1}`}</p>
      ))}
    </Slider>,
  )

const counter = (container: HTMLElement) => container.querySelector('.sl-count')?.textContent

afterEach(cleanup)

describe('Slider', () => {
  it('starts on the first slide, with the counter and the first arrow disabled', () => {
    const { container } = renderSlider()
    expect(counter(container)).toBe('01 / 06')
    expect(screen.getByRole('button', { name: 'Previous image' })).toHaveProperty('disabled', true)
    expect(screen.getByRole('button', { name: 'Next image' })).toHaveProperty('disabled', false)
    expect(screen.getByRole('region', { name: 'Gallery' }).getAttribute('tabindex')).toBe('0')
  })

  it('steps with the arrows and stops at the last slide', () => {
    const { container } = renderSlider(3)
    const next = screen.getByRole('button', { name: 'Next image' })
    fireEvent.click(next)
    expect(counter(container)).toBe('02 / 03')
    fireEvent.click(next)
    fireEvent.click(next)
    expect(counter(container)).toBe('03 / 03')
    expect(next).toHaveProperty('disabled', true)
    fireEvent.click(screen.getByRole('button', { name: 'Previous image' }))
    expect(counter(container)).toBe('02 / 03')
  })

  it('steps with the arrow keys on the focused region', () => {
    const { container } = renderSlider()
    const region = screen.getByRole('region', { name: 'Gallery' })
    fireEvent.keyDown(region, { key: 'ArrowRight' })
    fireEvent.keyDown(region, { key: 'ArrowRight' })
    expect(counter(container)).toBe('03 / 06')
    fireEvent.keyDown(region, { key: 'ArrowLeft' })
    expect(counter(container)).toBe('02 / 06')
  })

  it('steps one slide on a drag or swipe past 40px, and ignores a shorter one', () => {
    const { container } = renderSlider()
    const region = screen.getByRole('region', { name: 'Gallery' })
    fireEvent.pointerDown(region, { clientX: 300 })
    fireEvent.pointerUp(region, { clientX: 270 })
    expect(counter(container)).toBe('01 / 06')
    fireEvent.pointerDown(region, { clientX: 300 })
    fireEvent.pointerUp(region, { clientX: 200 })
    expect(counter(container)).toBe('02 / 06')
    fireEvent.pointerDown(region, { clientX: 200 })
    fireEvent.pointerUp(region, { clientX: 300 })
    expect(counter(container)).toBe('01 / 06')
  })

  it('keeps the slides out of view inert, and names each slide by its place', () => {
    const { container } = renderSlider(3)
    const slides = [...container.querySelectorAll('.sl-slide')]
    expect(slides.map((s) => s.getAttribute('aria-label'))).toEqual([
      '01 / 03',
      '02 / 03',
      '03 / 03',
    ])
    expect(slides.map((s) => s.hasAttribute('inert'))).toEqual([false, true, true])
    fireEvent.click(screen.getByRole('button', { name: 'Next image' }))
    expect(slides.map((s) => s.hasAttribute('inert'))).toEqual([true, false, true])
  })
})
