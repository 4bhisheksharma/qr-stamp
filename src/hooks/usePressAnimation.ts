import { useEffect, useRef, type RefObject } from 'react'

const PRESS: Keyframe[] = [
  { transform: 'scale(1)' },
  { transform: 'scale(0.982) rotate(-0.4deg)', offset: 0.3 },
  { transform: 'scale(1)' },
]

/** Gives an element a small stamped-down nudge whenever `trigger` changes. */
export function usePressAnimation(element: RefObject<HTMLElement | null>, trigger: string): void {
  const previous = useRef(trigger)
  useEffect(() => {
    if (previous.current === trigger) return
    previous.current = trigger
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    element.current?.animate(PRESS, { duration: 260, easing: 'ease-out' })
  }, [element, trigger])
}
