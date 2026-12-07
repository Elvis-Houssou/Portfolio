"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import * as Dialog from "@radix-ui/react-dialog"
import { animate, motion, useMotionValue, useTransform, type MotionValue, type PanInfo } from "framer-motion"
import { Play, Volume2, VolumeX, X } from "lucide-react"
import { cn, isVideo } from "@/lib/utils"

// Pose de chaque carte selon sa profondeur dans la pile (0 = dessus).
const POSES = [
  { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 },
  { x: 18, y: -14, scale: 0.95, rotate: 2.5, opacity: 1 },
  { x: 34, y: -26, scale: 0.9, rotate: 5, opacity: 0.85 },
]
const SETTLE = { type: "spring" as const, stiffness: 260, damping: 30, mass: 0.9 }

/** Image ou vidéo d'une carte. La vidéo ne joue que sur la carte du dessus. */
function Media({ src, alt, contain, active }: { src: string; alt: string; contain?: boolean; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const fit = contain ? "object-contain" : "object-cover object-left-top"

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (active) v.play().catch(() => {})
    else { v.pause(); setMuted(true) }
  }, [active])

  if (!isVideo(src)) {
    return <Image src={src} alt={alt} fill draggable={false} sizes={contain ? "100vw" : "(min-width:1024px) 560px, 100vw"} className={cn("pointer-events-none select-none", fit)} />
  }
  return (
    <>
      {/* "#t=0.1" : affiche une vraie image de la vidéo avant la lecture, plutôt qu'un cadre vide. */}
      <video ref={ref} src={`${src}#t=0.1`} aria-label={alt} muted={muted} loop playsInline preload="auto" className={cn("pointer-events-none h-full w-full bg-[#0B1530]", fit)} />
      <span className="font-code pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-[#0B1530]/80 px-2.5 py-1 text-[11px] text-white backdrop-blur">
        <Play size={11} fill="currentColor" /> VIDÉO
      </span>
      {contain && active && (
        <button
          type="button"
          onPointerDownCapture={(e) => e.stopPropagation()}
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? "Activer le son" : "Couper le son"}
          className="absolute bottom-4 left-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0B1530] shadow-lg"
        >
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      )}
    </>
  )
}

type CardProps = {
  src: string; alt: string; depth: number; flying: boolean; contain?: boolean
  canThrow: boolean; pull: MotionValue<number>; kick: { dx: number; dy: number; nonce: number } | null
  onThrow: () => void; onGone: () => void; onOpen?: () => void
}

/**
 * Une carte entière (cadre + image) : c'est elle qu'on attrape et qu'on jette.
 * Elle garde sa clé du début à la fin, donc elle continue son vol pendant que la suivante avance.
 */
function Card({ src, alt, depth, flying, contain, canThrow, pull, kick, onThrow, onGone, onOpen }: CardProps) {
  const top = depth === 0 && !flying
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useTransform([x, y], ([vx, vy]: number[]) => vx / 22 + vy / 60)
  // Les cartes de derrière se rapprochent pendant qu'on tire celle du dessus.
  const lift = useTransform(pull, [0, 1], [1, depth === 1 ? 1.045 : depth === 2 ? 1.03 : 1])

  const fling = (dx: number, dy: number, speed: number) => {
    const len = Math.hypot(dx, dy) || 1
    const far = Math.max(window.innerWidth, window.innerHeight) * 1.3
    const tx = (dx / len) * far
    const ty = (dy / len) * far
    // Plus le geste est rapide, plus le vol est court : la carte garde l'élan de la main.
    const duration = Math.min(0.6, Math.max(0.28, far / Math.max(speed, 1800)))
    onThrow()
    animate(pull, 0, { duration: 0.3 })
    animate(x, tx, { duration, ease: [0.15, 0.6, 0.35, 1] })
    animate(y, ty, { duration, ease: [0.15, 0.6, 0.35, 1], onComplete: onGone })
  }

  // Jet au clavier : on ne réagit qu'aux ordres donnés après l'arrivée de la carte sur le dessus.
  const seen = useRef(kick?.nonce)
  useEffect(() => {
    if (!kick || kick.nonce === seen.current) return
    seen.current = kick.nonce
    if (top && canThrow) fling(kick.dx, kick.dy, 2600)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kick?.nonce])

  // Un glisser ne doit jamais compter comme un clic d'agrandissement.
  const dragged = useRef(false)

  const onDragEnd = (_: unknown, { offset, velocity }: PanInfo) => {
    const dist = Math.hypot(offset.x, offset.y)
    const speed = Math.hypot(velocity.x, velocity.y)
    if (canThrow && (dist > 100 || speed > 600)) {
      // Direction = mélange du déplacement et de la vitesse au lâcher.
      fling(offset.x + velocity.x * 0.15, offset.y + velocity.y * 0.15, speed)
    } else {
      animate(x, 0, SETTLE)
      animate(y, 0, SETTLE)
      animate(pull, 0, SETTLE)
    }
  }

  const pose = POSES[flying ? 0 : depth]
  return (
    <motion.div
      initial={false}
      animate={pose}
      transition={SETTLE}
      className="absolute inset-0"
      style={{ zIndex: flying ? 20 : 10 - depth, pointerEvents: top ? "auto" : "none" }}
    >
      <motion.div
        drag={top}
        dragMomentum={false}
        dragElastic={1}
        onPointerDown={() => { dragged.current = false }}
        onDragStart={() => { dragged.current = true }}
        onDrag={(_, i) => pull.set(Math.min(1, Math.hypot(i.offset.x, i.offset.y) / 220))}
        onDragEnd={onDragEnd}
        onTap={top && onOpen ? () => { if (!dragged.current) onOpen() } : undefined}
        whileDrag={{ scale: 1.02, cursor: "grabbing" }}
        style={{ x, y, rotate, scale: top ? undefined : lift }}
        className={cn(
          "absolute inset-0 overflow-hidden rounded-2xl will-change-transform",
          top && "cursor-grab touch-none",
          contain ? "bg-[#0B1530] shadow-[0_30px_80px_rgba(0,0,0,.45)] ring-1 ring-white/10" : "border-[5px] border-white bg-[#EEF3FF] shadow-[0_24px_60px_rgba(11,42,134,.22)]",
        )}
      >
        <Media src={src} alt={alt} contain={contain} active={top} />
      </motion.div>
    </motion.div>
  )
}

type StackProps = {
  items: string[]; alt: string; index: number; onIndex: (i: number) => void
  onOpen?: () => void; contain?: boolean; className?: string
}

/** Pile de captures et vidéos : on attrape la carte du dessus et on la jette, dans n'importe quel sens. */
export function SwipeStack({ items, alt, index, onIndex, onOpen, contain, className }: StackProps) {
  const [flying, setFlying] = useState<number[]>([])
  const [kick, setKick] = useState<CardProps["kick"]>(null)
  const pull = useMotionValue(0)
  const n = items.length
  if (n === 0) return null

  const depths = Math.min(n, POSES.length)
  const shown = Array.from({ length: depths }, (_, d) => index + d).filter((c) => !flying.includes(c))
  const label = (c: number) => `${alt} — ${isVideo(items[c % n]) ? "vidéo" : "capture"} ${(c % n) + 1} sur ${n}`
  const keyThrow = (dx: number, dy: number) => n > 1 && setKick({ dx, dy, nonce: Date.now() })

  return (
    <div
      role="group"
      aria-roledescription="galerie à feuilleter"
      aria-label={`${alt}. Faites glisser la carte du dessus pour passer à la suivante${onOpen ? ", cliquez pour l'agrandir" : ""}. Flèches du clavier acceptées.`}
      tabIndex={0}
      onKeyDown={(e) => {
        const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
        if (dir) { e.preventDefault(); keyThrow(dir[0], dir[1]) }
        if (e.key === "Enter" && onOpen) onOpen()
      }}
      className={cn("relative rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-[#1F4FE0]/30", className)}
    >
      {[...flying, ...shown].map((c) => (
        <Card
          key={c}
          src={items[c % n]}
          alt={label(c)}
          depth={c - index}
          flying={flying.includes(c)}
          contain={contain}
          canThrow={n > 1}
          pull={pull}
          kick={kick}
          onThrow={() => { setFlying((f) => [...f, c]); onIndex(c + 1) }}
          onGone={() => setFlying((f) => f.filter((k) => k !== c))}
          onOpen={onOpen}
        />
      ))}
    </div>
  )
}

/** Bande de vignettes : images et vidéos, la courante est mise en avant. */
function Filmstrip({ items, index, onPick, dark }: { items: string[]; index: number; onPick: (k: number) => void; dark?: boolean }) {
  const cur = index % items.length
  return (
    <div className="flex max-w-full gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
      {items.map((src, k) => (
        <button
          key={src}
          type="button"
          onClick={() => onPick(k)}
          aria-label={`Afficher ${isVideo(src) ? "la vidéo" : "la capture"} ${k + 1}`}
          aria-current={k === cur}
          className={cn(
            "relative h-12 w-[72px] flex-none overflow-hidden rounded-lg border-2 transition-all duration-300",
            k === cur ? "border-[#1F4FE0] opacity-100" : cn("border-transparent opacity-55 hover:opacity-90", dark && "opacity-45"),
          )}
        >
          {isVideo(src) ? (
            <>
              <video src={`${src}#t=0.1`} muted preload="metadata" className="h-full w-full bg-[#0B1530] object-cover" />
              <Play size={14} fill="white" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white drop-shadow" />
            </>
          ) : (
            <Image src={src} alt="" fill sizes="72px" className="object-cover object-left-top" />
          )}
        </button>
      ))}
    </div>
  )
}

/** Pile + vignettes ; un clic ouvre la galerie en grand, où l'on continue à jeter les cartes. */
export function SwipeGallery({ items, alt, className }: { items: string[]; alt: string; className?: string }) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const n = items.length
  // Aller à la vignette k en avançant dans la pile (les cartes gardent leurs clés).
  const pick = (k: number) => setIndex((i) => i + ((k - (i % n) + n) % n))
  const videos = items.filter(isVideo).length

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <SwipeStack items={items} alt={alt} index={index} onIndex={setIndex} onOpen={() => setOpen(true)} className={className} />
      <div className="mt-6 space-y-3">
        {n > 1 && <Filmstrip items={items} index={index} onPick={pick} />}
        <p className="font-code text-xs text-[#3A4566]">
          {(index % n) + 1} / {n}
          {videos > 0 && ` · ${videos} vidéo${videos > 1 ? "s" : ""}`}
          {" · "}{n > 1 ? "attrapez la carte et jetez-la · cliquez pour agrandir" : "cliquez pour agrandir"}
        </p>
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0B1530]/92 backdrop-blur-md data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 overflow-hidden p-4 outline-none data-[state=open]:animate-in data-[state=open]:zoom-in-95 data-[state=open]:fade-in-0 sm:p-10">
          <Dialog.Title className="sr-only">{alt}</Dialog.Title>
          <Dialog.Description className="sr-only">Faites glisser la carte dans n&apos;importe quel sens pour voir la suivante. Échap pour fermer.</Dialog.Description>
          <Dialog.Close aria-label="Fermer" className="absolute right-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#0B1530] shadow-lg">
            <X size={20} />
          </Dialog.Close>
          <SwipeStack items={items} alt={alt} index={index} onIndex={setIndex} contain className="aspect-video w-[min(92vw,calc(70vh*16/9))]" />
          <div className="z-30 flex max-w-full flex-col items-center gap-3">
            {n > 1 && <Filmstrip items={items} index={index} onPick={pick} dark />}
            <p className="font-code text-xs text-white/80">{(index % n) + 1} / {n} · jetez la carte pour passer à la suivante</p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
