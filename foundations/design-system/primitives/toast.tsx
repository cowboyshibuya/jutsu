// Stack and timing adapted from Kobra Toast (https://kobra.systems/components/toast).
import { useDirection } from '@base-ui/react/direction-provider'
import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  animate,
  AnimatePresence,
  cancelFrame,
  frame,
  motion,
  MotionConfig,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
} from 'motion/react'

import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react"
import { Button, CloseButton, Spinner } from "./button"
import { cn } from '../lib/utils'

const EVENT = 'kobra:toast'
const LIFETIME = 2400

const DETAIL_LIFETIME = 4000

const ACTION_LIFETIME = 6000
const GAP = 8

const PEEK = 10
const SHRINK = 0.03
const DEPTH = 3
const FADE = 0.15
const REACH = 10
const SWIPE = 44
const FLICK = 380
const MORPH = { type: 'spring', duration: 0.3, bounce: 0 } as const
const EXIT = { type: 'spring', duration: 0.2, bounce: 0 } as const

const LINE_HEIGHT = 36

type ToastSide = 'top' | 'bottom'

type ToastAlign = 'start' | 'center' | 'end' | 'left' | 'right'
type ToastPosition = `${ToastSide}-${ToastAlign}`
type ToastEdge = 'start' | 'center' | 'end'

const JUSTIFY: Record<ToastEdge, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
}

type ToastState = 'pending' | 'success' | 'error' | 'warning' | 'info'
type ToastAction = { label: string; run: () => void }
type ToastInput = {
  id?: string
  message: string

  description?: string
  state?: ToastState
  action?: ToastAction
  lifetime?: number
}
type Note = ToastInput & { id: string }
type ToastClock = { waits: Map<string, number>; since: number | null }
type StackSlot = { y: number; scale: number; opacity: number }
type StackCard = {
  id: string
  render: (behind: boolean) => ReactNode
}

let nextId = 0

function notify(input: string | ToastInput) {
  const detail = typeof input === 'string' ? { message: input } : input
  const id = detail.id ?? `toast-${++nextId}`
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { ...detail, id } }))
  return id
}

type ToastOptions = Omit<ToastInput, 'message' | 'state'>

export const toast = Object.assign(notify, {
  success: (message: string, options?: ToastOptions) => notify({ ...options, message, state: 'success' }),
  error: (message: string, options?: ToastOptions) => notify({ ...options, message, state: 'error' }),
})

function upsertToast(notes: readonly Note[], note: Note): Note[] {
  const index = notes.findIndex((item) => item.id === note.id)
  return index === -1 ? [note, ...notes] : notes.map((item, at) => (at === index ? note : item))
}

function dismissDelay(
  state: ToastState | undefined,
  hasAction: boolean,
  lifetime?: number,
  hasDetail = false,
): number | null {
  if (state === 'pending') return null
  if (lifetime !== undefined) return lifetime
  return hasAction ? ACTION_LIFETIME : hasDetail ? DETAIL_LIFETIME : LIFETIME
}

function tick(clock: ToastClock, at: number) {
  if (clock.since === null) return

  const spent = at - clock.since
  clock.since = at
  for (const [id, left] of clock.waits) clock.waits.set(id, left - spent)
}

function pileSlot(index: number): StackSlot {
  const depth = Math.min(index, DEPTH - 1)
  return {
    y: depth * PEEK,
    scale: 1 - depth * SHRINK,
    opacity: index < DEPTH ? 1 - depth * FADE : 0,
  }
}

function fanSlot(index: number, heights: readonly number[]): StackSlot {
  let y = 0
  for (let at = 0; at < index; at++) y += (heights[at] ?? LINE_HEIGHT) + GAP
  return { y, scale: 1, opacity: 1 }
}

function ToastGlyph({ state }: { state: ToastState }) {
  if (state === "pending") return <Spinner className="size-4" />
  const Icon = {
    success: CircleCheck,
    error: CircleAlert,
    warning: TriangleAlert,
    info: Info,
  }[state]
  return <Icon aria-hidden className={cn("size-4 shrink-0", state === "error" && "text-danger-ink")} />
}

function ToastPill({
  state,
  message,
  description,
  action,
  onAction,
  onDismiss,
  behind,
}: ToastInput & { onAction: () => void; onDismiss: () => void; behind: boolean }) {
  const reducedMotion = useReducedMotion()
  return (
    <motion.div
      inert={behind}
      drag={!behind && !reducedMotion}
      dragSnapToOrigin
      dragElastic={0.6}
      dragMomentum={false}
      dragTransition={{ bounceStiffness: 520, bounceDamping: 42 }}
      onDragEnd={(_, { offset, velocity }) => {
        if (Math.hypot(offset.x, offset.y) > SWIPE || Math.hypot(velocity.x, velocity.y) > FLICK) onDismiss()
      }}
      className={cn(
        "flex w-max max-w-full items-center gap-2 border border-line bg-raised py-1 ps-3 pe-1 text-label text-ink shadow-toast",
        description ? "rounded-menu" : "min-h-control-lg rounded-control",
        behind ? "pointer-events-none" : "pointer-events-auto",
      )}
    >
      <div className={cn("flex min-w-0 items-center gap-2", behind && "invisible")}>
        {state ? <ToastGlyph state={state} /> : null}
        <div className="min-w-0 break-words">
          <p className="font-medium">
            {state === "error" || state === "warning" ? <span className="sr-only">{state}. </span> : null}
            {message}
          </p>
          {description ? <p className="text-meta text-ink-muted">{description}</p> : null}
        </div>
        {action ? <Button type="button" size="sm" onClick={onAction}>{action.label}</Button> : null}
        <CloseButton aria-label="Dismiss notification" onClick={onDismiss} />
      </div>
    </motion.div>
  )
}

function sameBoxes(
  first: Record<string, { width: number; height: number }>,
  second: Record<string, { width: number; height: number }>,
) {
  const ids = Object.keys(second)
  return (
    ids.length === Object.keys(first).length &&
    ids.every(
      (id) => first[id]?.width === second[id]?.width && first[id]?.height === second[id]?.height,
    )
  )
}

type Side = 'maxWidth' | 'maxHeight'

function useCap(box: RefObject<HTMLDivElement | null>, side: Side, cap: number | null) {
  const limit = useMotionValue<number | string>('none')

  useLayoutEffect(() => {
    const element = box.current
    if (!element) return

    const natural = () => {
      const held = element.style[side]
      element.style[side] = ''
      const size = side === 'maxWidth' ? element.offsetWidth : element.offsetHeight
      element.style[side] = held
      return size
    }
    if (cap === null) {
      if (limit.get() === 'none') return
      const release = () => limit.set('none')
      const controls = animate(limit, natural(), {
        ...MORPH,

        onComplete: () => frame.update(release),
      })
      return () => {
        controls.stop()
        cancelFrame(release)
      }
    }

    if (limit.get() === 'none') limit.set(natural())
    const controls = animate(limit, cap, MORPH)
    return () => controls.stop()
  }, [box, side, cap, limit])

  return limit
}

function DeckCap({
  width,
  height,
  ref,
  children,
}: {
  width: number | null
  height: number | null
  ref: (element: HTMLDivElement | null) => void
  children: ReactNode
}) {
  const box = useRef<HTMLDivElement | null>(null)
  const maxWidth = useCap(box, 'maxWidth', width)
  const maxHeight = useCap(box, 'maxHeight', height)

  return (
    <motion.div
      ref={(element) => {
        box.current = element
        ref(element)
      }}
      style={{ maxWidth, maxHeight }}

      className="relative flex min-w-0 max-w-full flex-col"
    >
      {children}
    </motion.div>
  )
}

function DeckSlot({
  layer,
  style,
  ...motionProps
}: ComponentProps<typeof motion.div> & { layer: number }) {
  const present = useIsPresent()
  return <motion.div {...motionProps} inert={!present} style={{ ...style, zIndex: present ? layer : 0 }} />
}

function ToastStack({
  cards,
  onOpen,
  position,
}: {
  cards: StackCard[]
  onOpen: (open: boolean) => void
  position: ToastPosition
}) {
  const [pointing, setPointing] = useState(false)
  const [focused, setFocused] = useState(false)
  const [holding, setHolding] = useState(false)
  const [boxes, setBoxes] = useState<Record<string, { width: number; height: number }>>({})
  const measured = useRef(new Map<string, HTMLElement>())
  const root = useRef<HTMLDivElement>(null)
  const textDirection = useDirection()

  const open = pointing || focused || holding
  const piled = cards.length > 1 && !open

  useEffect(() => onOpen(open), [onOpen, open])

  useEffect(() => {
    if (!holding) return
    const release = () => setHolding(false)

    const check = (event: PointerEvent) => {
      if (event.buttons === 0) release()
    }
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    window.addEventListener('pointermove', check)
    return () => {
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
      window.removeEventListener('pointermove', check)
    }
  }, [holding])

  const at = useRef<{ x: number; y: number } | null>(null)
  const overCards = useCallback(
    () =>
      at.current !== null &&
      [...measured.current.values()].some((element) => {
        const box = element.getBoundingClientRect()
        return (
          at.current!.x >= box.left - REACH &&
          at.current!.x <= box.right + REACH &&
          at.current!.y >= box.top - REACH &&
          at.current!.y <= box.bottom + REACH
        )
      }),
    [],
  )

  const hasCards = cards.length > 0
  useEffect(() => {
    if (!hasCards) {
      at.current = null
      setPointing(false)
      return
    }
    const onMove = (event: PointerEvent) => {
      at.current = { x: event.clientX, y: event.clientY }
      setPointing(overCards())
    }

    const onLeave = () => {
      at.current = null
      setPointing(false)
    }

    window.addEventListener('pointermove', onMove)
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [hasCards, overCards])

  useEffect(() => {
    if (!pointing) return
    let frame = requestAnimationFrame(function check() {
      if (!overCards()) {
        setPointing(false)
        return
      }
      frame = requestAnimationFrame(check)
    })
    return () => cancelAnimationFrame(frame)
  }, [pointing, overCards])

  useEffect(() => {
    if (!focused) return
    let frame = requestAnimationFrame(function check() {
      if (!root.current?.contains(document.activeElement)) {
        setFocused(false)
        return
      }
      frame = requestAnimationFrame(check)
    })
    return () => cancelAnimationFrame(frame)
  }, [focused])

  const measure = useCallback(() => {
    const next: Record<string, { width: number; height: number }> = {}
    for (const [id, element] of measured.current) {

      const { maxWidth, maxHeight } = element.style
      element.style.maxWidth = ''
      element.style.maxHeight = ''
      next[id] = { width: element.offsetWidth, height: element.offsetHeight }
      element.style.maxWidth = maxWidth
      element.style.maxHeight = maxHeight
    }
    setBoxes((current) => (sameBoxes(current, next) ? current : next))
  }, [])

  useLayoutEffect(measure, [cards, measure])

  const sizes = useRef<ResizeObserver | null>(null)
  useEffect(() => {
    const observer = new ResizeObserver(measure)
    for (const element of measured.current.values()) observer.observe(element)
    sizes.current = observer
    return () => observer.disconnect()
  }, [measure])

  const heights = cards.map((card) => boxes[card.id]?.height ?? LINE_HEIGHT)
  const deck = cards[0] ? boxes[cards[0].id] : undefined
  const [side, align] = position.split('-') as [ToastSide, ToastAlign]
  const rtl = textDirection === 'rtl'
  const edge: ToastEdge =
    align === 'left' ? (rtl ? 'end' : 'start') : align === 'right' ? (rtl ? 'start' : 'end') : align

  const corner = edge === 'center' ? 'center' : (edge === 'start') !== rtl ? 'left' : 'right'

  const fall = side === 'top' ? 1 : -1

  return (
    <motion.div
      ref={root}
      aria-live="polite"
      onPointerDown={() => setHolding(true)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
      className={cn(
        'pointer-events-none fixed inset-x-0 z-100',
        side === 'top' ? 'top-4' : 'bottom-4',
      )}
    >
      <AnimatePresence initial={false}>
        {cards.map((card, index) => {
          const slot = piled ? pileSlot(index) : fanSlot(index, heights)

          const drop =
            piled && index > 0
              ? Math.max(0, (heights[0] ?? LINE_HEIGHT) - (heights[index] ?? LINE_HEIGHT))
              : 0
          const y = (slot.y + drop) * fall
          const from = (slot.y + drop - 8) * fall
          return (
            <DeckSlot
              key={card.id}
              layer={cards.length - index}
              style={{

                transformOrigin: `${side} ${corner}`,
              }}
              initial={{ opacity: 0, y: from, scale: slot.scale * 0.98 }}
              animate={{ opacity: slot.opacity, y, scale: slot.scale }}
              exit={{ opacity: 0, y: from, scale: slot.scale * 0.96, transition: EXIT }}
              transition={MORPH}
              className={cn(
                'absolute inset-x-0 flex px-4',
                side === 'top' ? 'top-0' : 'bottom-0',
                JUSTIFY[edge],
              )}
              aria-hidden={slot.opacity === 0 || undefined}
            >
              <DeckCap
                width={piled && index > 0 ? (deck?.width ?? null) : null}
                height={piled && index > 0 ? (deck?.height ?? null) : null}
                ref={(element) => {
                  if (element) {
                    measured.current.set(card.id, element)
                    sizes.current?.observe(element)
                    return
                  }
                  const gone = measured.current.get(card.id)
                  if (gone) sizes.current?.unobserve(gone)
                  measured.current.delete(card.id)
                }}
              >
                {card.render(piled && index > 0)}
              </DeckCap>
            </DeckSlot>
          )
        })}
      </AnimatePresence>
    </motion.div>
  )
}

function subscribeVisibility(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange)
  return () => document.removeEventListener('visibilitychange', onChange)
}

function useDocumentHidden() {
  return useSyncExternalStore(
    subscribeVisibility,
    () => document.hidden,
    () => false,
  )
}

export function Toaster({ position = 'bottom-right' }: { position?: ToastPosition }) {
  const [notes, setNotes] = useState<Note[]>([])
  const [reading, setReading] = useState(false)
  const hidden = useDocumentHidden()

  const paused = reading || hidden
  const clock = useRef<ToastClock>({ waits: new Map(), since: null })

  const issued = useRef<string | null>(null)

  useEffect(() => {
    clock.current.since = performance.now()

    const onToast = (event: Event) => {
      const note = (event as CustomEvent<Note>).detail
      issued.current = note.id
      setNotes((current) => upsertToast(current, note))
      tick(clock.current, performance.now())
      const delay = dismissDelay(
        note.state,
        note.action !== undefined,
        note.lifetime,
        note.description !== undefined,
      )
      if (delay === null) clock.current.waits.delete(note.id)
      else clock.current.waits.set(note.id, delay)
    }
    window.addEventListener(EVENT, onToast)
    return () => window.removeEventListener(EVENT, onToast)
  }, [])

  useEffect(() => {
    tick(clock.current, performance.now())
    clock.current.since = paused ? null : performance.now()
  }, [paused])

  useEffect(() => {
    if (paused) return

    tick(clock.current, performance.now())
    const waits = [...clock.current.waits.values()]
    if (waits.length === 0) return

    const timer = window.setTimeout(
      () => {
        tick(clock.current, performance.now())
        const expired = new Set<string>()
        for (const [id, left] of clock.current.waits) {
          if (left <= 0) expired.add(id)
        }
        for (const id of expired) clock.current.waits.delete(id)
        setNotes((current) => current.filter((note) => !expired.has(note.id)))
      },
      Math.max(0, Math.min(...waits)),
    )
    return () => window.clearTimeout(timer)
  }, [notes, paused])

  return (
    <MotionConfig reducedMotion="user">
      <ToastStack
        position={position}
        onOpen={setReading}
        cards={notes.map((note) => {
          const drop = () => {
            clock.current.waits.delete(note.id)
            setNotes((current) => current.filter((item) => item.id !== note.id))
          }

          const act = () => {
            issued.current = null
            note.action?.run()
            if (issued.current !== note.id) drop()
          }
          return {
            id: note.id,
            render: (behind) => (
              <ToastPill
                state={note.state}
                message={note.message}
                description={note.description}
                action={note.action}
                onAction={act}
                onDismiss={drop}
                behind={behind}
              />
            ),
          }
        })}
      />
    </MotionConfig>
  )
}
