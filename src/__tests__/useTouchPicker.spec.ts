import { afterEach, describe, expect, it, vi } from 'vitest'

import { useTouchPicker, type TouchLikeEvent } from '../composables/useTouchPicker'

const touchEvent = (points: Array<{ id: number; x: number; y: number }>): TouchLikeEvent => ({
  changedTouches: points.map((point) => ({
    identifier: point.id,
    clientX: point.x,
    clientY: point.y,
  })),
})

describe('useTouchPicker', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('waits for 2 fingers, then counts down and selects one', () => {
    vi.useFakeTimers()
    const picker = useTouchPicker({
      inactivityDelayMs: 3000,
      countdownMs: 2000,
      random: () => 0,
    })

    picker.handleTouchStart(touchEvent([{ id: 1, x: 100, y: 100 }]))
    expect(picker.phase.value).toBe('idle')

    vi.advanceTimersByTime(5000)
    expect(picker.phase.value).toBe('idle')

    picker.handleTouchStart(touchEvent([{ id: 2, x: 220, y: 120 }]))
    expect(picker.phase.value).toBe('collecting')

    vi.advanceTimersByTime(3000)
    expect(picker.phase.value).toBe('countdown')

    vi.advanceTimersByTime(2000)
    expect(picker.phase.value).toBe('selected')
    expect(picker.visibleParticipants.value).toHaveLength(1)
  })

  it('cancels countdown when a new finger appears', () => {
    vi.useFakeTimers()
    const picker = useTouchPicker({
      inactivityDelayMs: 3000,
      countdownMs: 2000,
      random: () => 0,
    })

    picker.handleTouchStart(touchEvent([{ id: 1, x: 40, y: 50 }]))
    picker.handleTouchStart(touchEvent([{ id: 2, x: 140, y: 150 }]))

    vi.advanceTimersByTime(3000)
    expect(picker.phase.value).toBe('countdown')

    picker.handleTouchStart(touchEvent([{ id: 3, x: 240, y: 250 }]))
    expect(picker.phase.value).toBe('collecting')

    vi.advanceTimersByTime(2999)
    expect(picker.phase.value).toBe('collecting')

    vi.advanceTimersByTime(1)
    expect(picker.phase.value).toBe('countdown')
  })

  it('resets only when the final finger leaves', () => {
    vi.useFakeTimers()
    const picker = useTouchPicker({
      inactivityDelayMs: 3000,
      countdownMs: 2000,
      random: () => 0,
    })

    picker.handleTouchStart(touchEvent([{ id: 1, x: 40, y: 50 }]))
    picker.handleTouchStart(touchEvent([{ id: 2, x: 140, y: 150 }]))
    vi.advanceTimersByTime(5000)
    expect(picker.phase.value).toBe('selected')

    picker.handleTouchEnd(touchEvent([{ id: 1, x: 40, y: 50 }]))
    expect(picker.phase.value).toBe('selected')
    expect(picker.activeCount.value).toBe(1)

    picker.handleTouchEnd(touchEvent([{ id: 2, x: 140, y: 150 }]))
    expect(picker.phase.value).toBe('idle')
    expect(picker.activeCount.value).toBe(0)
    expect(picker.visibleParticipants.value).toHaveLength(0)
  })

  it('supports more than five simultaneous participants', () => {
    vi.useFakeTimers()
    const picker = useTouchPicker({
      inactivityDelayMs: 3000,
      countdownMs: 2000,
      random: () => 0,
    })

    picker.handleTouchStart(
      touchEvent([
        { id: 1, x: 30, y: 30 },
        { id: 2, x: 60, y: 60 },
        { id: 3, x: 90, y: 90 },
        { id: 4, x: 120, y: 120 },
        { id: 5, x: 150, y: 150 },
        { id: 6, x: 180, y: 180 },
        { id: 7, x: 210, y: 210 },
      ]),
    )

    expect(picker.activeCount.value).toBe(7)
    expect(picker.phase.value).toBe('collecting')

    vi.advanceTimersByTime(3000)
    expect(picker.phase.value).toBe('countdown')

    vi.advanceTimersByTime(2000)
    expect(picker.phase.value).toBe('selected')
    expect(picker.visibleParticipants.value).toHaveLength(1)
  })
})
