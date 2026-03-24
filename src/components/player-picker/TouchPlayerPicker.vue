<script setup lang="ts">
import { computed } from 'vue'

import {
    useTouchPicker,
    type PickerParticipant,
    type TouchLikeEvent,
} from '../../composables/useTouchPicker'

const {
    phase,
    activeCount,
    visibleParticipants,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
} = useTouchPicker({
    inactivityDelayMs: 3000,
    countdownMs: 2000,
})

const usePointerEvents = typeof window !== 'undefined' && 'PointerEvent' in window

const statusText = computed(() => {
    if (phase.value === 'selected') {
        return 'First player selected.'
    }

    if (phase.value === 'countdown') {
        return 'Ready...'
    }

    if (activeCount.value < 2) {
        return 'Place at least two fingers on screen.'
    }

    return 'Hold still. Selection starts soon.'
})

const toCircleStyle = (participant: PickerParticipant) => ({
    left: `${participant.x}px`,
    top: `${participant.y}px`,
    backgroundColor: participant.color,
})

const onTouchStart = (event: TouchEvent) => {
    if (usePointerEvents) {
        return
    }

    handleTouchStart(event as unknown as TouchLikeEvent)
}

const onTouchMove = (event: TouchEvent) => {
    if (usePointerEvents) {
        return
    }

    handleTouchMove(event as unknown as TouchLikeEvent)
}

const onTouchEnd = (event: TouchEvent) => {
    if (usePointerEvents) {
        return
    }

    handleTouchEnd(event as unknown as TouchLikeEvent)
}

const pointerToTouchEvent = (event: PointerEvent): TouchLikeEvent => ({
    changedTouches: [
        {
            identifier: event.pointerId,
            clientX: event.clientX,
            clientY: event.clientY,
        },
    ],
})

const onPointerDown = (event: PointerEvent) => {
    if (!usePointerEvents || event.pointerType !== 'touch') {
        return
    }

    handleTouchStart(pointerToTouchEvent(event))
}

const onPointerMove = (event: PointerEvent) => {
    if (!usePointerEvents || event.pointerType !== 'touch') {
        return
    }

    handleTouchMove(pointerToTouchEvent(event))
}

const onPointerEnd = (event: PointerEvent) => {
    if (!usePointerEvents || event.pointerType !== 'touch') {
        return
    }

    handleTouchEnd(pointerToTouchEvent(event))
}
</script>

<template>
    <main class="picker-root">
        <div class="touch-surface" data-testid="touch-surface" @touchstart.prevent="onTouchStart"
            @touchmove.prevent="onTouchMove" @touchend.prevent="onTouchEnd" @touchcancel.prevent="onTouchEnd"
            @pointerdown.prevent="onPointerDown" @pointermove.prevent="onPointerMove" @pointerup.prevent="onPointerEnd"
            @pointercancel.prevent="onPointerEnd">
            <p class="status-text" data-testid="status-text">{{ statusText }}</p>

            <div v-for="participant in visibleParticipants" :key="participant.id" class="finger-circle" :class="{
                'is-countdown': phase === 'countdown',
                'is-selected': phase === 'selected',
            }" :style="toCircleStyle(participant)" data-testid="finger-circle" />
        </div>
    </main>
</template>

<style scoped>
:global(*) {
    box-sizing: border-box;
}

.picker-root {
    --circle-size: 5.8rem;
    --circle-size-compact: 4.8rem;
    --winner-scale: 1.62;
    --pulse-scale: 1.1;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    font-family: 'Poppins', 'Avenir Next', 'Segoe UI', sans-serif;
}

.touch-surface {
    position: relative;
    width: 100%;
    height: 100%;
    touch-action: none;
    background:
        radial-gradient(circle at 15% 20%, rgba(255, 209, 102, 0.3), transparent 40%),
        radial-gradient(circle at 80% 15%, rgba(61, 157, 242, 0.25), transparent 42%),
        linear-gradient(135deg, #0d1b2a 0%, #1b263b 55%, #2a3f5f 100%);
}

.status-text {
    position: absolute;
    top: 1.2rem;
    left: 50%;
    transform: translateX(-50%);
    margin: 0;
    padding: 0.55rem 1rem;
    border-radius: 999px;
    color: #f1f4f8;
    background: rgba(13, 27, 42, 0.7);
    letter-spacing: 0.02em;
    font-size: clamp(0.95rem, 1.3vw, 1.15rem);
}

.finger-circle {
    position: absolute;
    width: var(--circle-size);
    height: var(--circle-size);
    border-radius: 999px;
    transform: translate(-50%, -50%) scale(1);
    box-shadow:
        0 10px 24px rgba(0, 0, 0, 0.35),
        0 0 0 3px rgba(255, 255, 255, 0.86) inset;
    transform-origin: center center;
    will-change: transform;
}

.finger-circle.is-countdown {
    animation: pulse 0.5s ease-in-out infinite alternate;
}

.finger-circle.is-selected {
    animation: winner-pop 0.38s cubic-bezier(0.18, 0.82, 0.3, 1.1) forwards;
}

@keyframes pulse {
    from {
        transform: translate(-50%, -50%) scale(1);
    }

    to {
        transform: translate(-50%, -50%) scale(var(--pulse-scale));
    }
}

@keyframes winner-pop {
    from {
        transform: translate(-50%, -50%) scale(1);
    }

    to {
        transform: translate(-50%, -50%) scale(var(--winner-scale));
    }
}

@media (max-height: 500px) {
    .status-text {
        top: 0.8rem;
        font-size: 0.9rem;
    }

    .picker-root {
        --circle-size: var(--circle-size-compact);
    }
}
</style>