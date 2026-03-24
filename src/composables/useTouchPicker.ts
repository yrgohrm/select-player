import { computed, reactive, ref } from 'vue'

export type PickerPhase = 'idle' | 'collecting' | 'countdown' | 'selected'

export interface TouchPointLike {
  identifier: number
  clientX: number
  clientY: number
}

export interface TouchLikeEvent {
  changedTouches: ArrayLike<TouchPointLike>
}

export interface PickerParticipant {
  id: number
  x: number
  y: number
  color: string
  order: number
}

export interface UseTouchPickerOptions {
  inactivityDelayMs?: number
  countdownMs?: number
  random?: () => number
}

const DEFAULT_COLORS = [
  '#ff6b6b',
  '#3d9df2',
  '#18b38c',
  '#ff9f1a',
  '#ffd166',
  '#5f6caf',
  '#e76f51',
  '#00a6a6',
  '#8fbc8f',
  '#f07167',
  '#4ecdc4',
  '#f4a261',
]

const toPoints = (points: ArrayLike<TouchPointLike>): TouchPointLike[] => Array.from(points)

export function useTouchPicker(options: UseTouchPickerOptions = {}) {
  const inactivityDelayMs = options.inactivityDelayMs ?? 3000
  const countdownMs = options.countdownMs ?? 2000
  const randomFn = options.random ?? Math.random

  const participants = reactive(new Map<number, PickerParticipant>())
  const phase = ref<PickerPhase>('idle')
  const winnerId = ref<number | null>(null)
  const winnerSnapshot = ref<PickerParticipant | null>(null)
  const colorIndex = ref(0)

  let inactivityTimer: ReturnType<typeof setTimeout> | null = null
  let countdownTimer: ReturnType<typeof setTimeout> | null = null

  const activeParticipants = computed(() =>
    Array.from(participants.values()).sort((a, b) => a.order - b.order),
  )
  const activeCount = computed(() => participants.size)

  const visibleParticipants = computed(() => {
    if (phase.value === 'selected' && winnerSnapshot.value) {
      return [winnerSnapshot.value]
    }

    return activeParticipants.value
  })

  const clearTimers = () => {
    if (inactivityTimer) {
      clearTimeout(inactivityTimer)
      inactivityTimer = null
    }

    if (countdownTimer) {
      clearTimeout(countdownTimer)
      countdownTimer = null
    }
  }

  const resetRound = () => {
    clearTimers()
    participants.clear()
    phase.value = 'idle'
    winnerId.value = null
    winnerSnapshot.value = null
    colorIndex.value = 0
  }

  const nextColor = () => {
    const color = DEFAULT_COLORS[colorIndex.value % DEFAULT_COLORS.length] ?? '#3d9df2'
    colorIndex.value += 1
    return color
  }

  const selectWinner = () => {
    const current = activeParticipants.value
    if (current.length < 2) {
      phase.value = current.length === 0 ? 'idle' : 'collecting'
      return
    }

    const index = Math.floor(randomFn() * current.length)
    const winner = current[index] ?? current[0]
    if (!winner) {
      phase.value = 'idle'
      return
    }

    winnerId.value = winner.id
    winnerSnapshot.value = { ...winner }
    phase.value = 'selected'

    if (inactivityTimer) {
      clearTimeout(inactivityTimer)
      inactivityTimer = null
    }
    if (countdownTimer) {
      clearTimeout(countdownTimer)
      countdownTimer = null
    }
  }

  const startCountdown = () => {
    if (phase.value === 'selected' || activeCount.value < 2) {
      return
    }

    phase.value = 'countdown'
    if (countdownTimer) {
      clearTimeout(countdownTimer)
    }
    countdownTimer = setTimeout(selectWinner, countdownMs)
  }

  const restartInactivityTimer = () => {
    if (phase.value === 'selected' || activeCount.value < 2) {
      return
    }

    phase.value = 'collecting'

    if (inactivityTimer) {
      clearTimeout(inactivityTimer)
    }

    if (countdownTimer) {
      clearTimeout(countdownTimer)
      countdownTimer = null
    }

    inactivityTimer = setTimeout(startCountdown, inactivityDelayMs)
  }

  const upsertTouch = (point: TouchPointLike) => {
    const existing = participants.get(point.identifier)
    if (existing) {
      existing.x = point.clientX
      existing.y = point.clientY
      return false
    }

    participants.set(point.identifier, {
      id: point.identifier,
      x: point.clientX,
      y: point.clientY,
      color: nextColor(),
      order: colorIndex.value,
    })
    return true
  }

  const handleTouchStart = (event: TouchLikeEvent) => {
    const changed = toPoints(event.changedTouches)
    let hasNewFinger = false

    for (const point of changed) {
      if (upsertTouch(point)) {
        hasNewFinger = true
      }
    }

    if (!hasNewFinger || phase.value === 'selected') {
      return
    }

    if (activeCount.value >= 2) {
      restartInactivityTimer()
    } else {
      phase.value = 'idle'
      clearTimers()
    }
  }

  const handleTouchMove = (event: TouchLikeEvent) => {
    const changed = toPoints(event.changedTouches)

    for (const point of changed) {
      const existing = participants.get(point.identifier)
      if (!existing) {
        continue
      }

      existing.x = point.clientX
      existing.y = point.clientY

      if (winnerId.value === point.identifier && winnerSnapshot.value) {
        winnerSnapshot.value.x = point.clientX
        winnerSnapshot.value.y = point.clientY
      }
    }
  }

  const handleTouchEnd = (event: TouchLikeEvent) => {
    const changed = toPoints(event.changedTouches)

    for (const point of changed) {
      participants.delete(point.identifier)
    }

    if (activeCount.value === 0) {
      resetRound()
      return
    }

    if (phase.value === 'selected') {
      return
    }

    if (activeCount.value < 2) {
      phase.value = 'idle'
      clearTimers()
      return
    }

    restartInactivityTimer()
  }

  return {
    phase,
    activeCount,
    visibleParticipants,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    resetRound,
  }
}
