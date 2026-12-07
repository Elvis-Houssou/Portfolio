"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion"

/*
 * Système solaire : le portrait est le soleil. Chaque orbite a son propre plan incliné
 * (certaines tournent à plat, d'autres de haut en bas), son rayon, sa vitesse et son sens.
 * Tout élément en orbite annule ensuite toutes les rotations au-dessus de lui pour rester face à l'écran.
 */

const DESIGN = 760 // largeur de référence de la scène, mise à l'échelle selon la place disponible
const PITCH = -14 // inclinaison de repos du système (vue légèrement plongeante)
const YAW_SPEED = 5 // dérive lente du système entier, en degrés par seconde

type Body =
  | { kind: "project"; slot: number; w: number; h: number }
  | { kind: "chip"; label: string; cls: string }
  | { kind: "dot"; size: number }

type OrbitCfg = { r: number; tiltX: number; tiltZ: number; speed: number; path: string; bodies: Body[] }

const ORBITS: OrbitCfg[] = [
  // Grande orbite presque à plat : le projet phare, grand, et un plus petit.
  { r: 300, tiltX: 0, tiltZ: 6, speed: -9, path: "border-dashed border-[#9DB3F2]", bodies: [
    { kind: "project", slot: 0, w: 172, h: 110 }, { kind: "project", slot: 3, w: 118, h: 76 },
  ] },
  // Orbite très inclinée : les cartes montent et descendent en passant derrière le portrait.
  { r: 235, tiltX: 8, tiltZ: 64, speed: 14, path: "border-[#C4D2F7]", bodies: [
    { kind: "project", slot: 1, w: 140, h: 90 }, { kind: "project", slot: 4, w: 104, h: 68 },
  ] },
  // Orbite inclinée dans l'autre sens.
  { r: 190, tiltX: -18, tiltZ: -52, speed: -19, path: "border-dashed border-[#C4D2F7]", bodies: [
    { kind: "project", slot: 2, w: 124, h: 80 }, { kind: "dot", size: 14 },
  ] },
  // Lunes proches : la stack, sur une orbite presque verticale.
  { r: 140, tiltX: 0, tiltZ: -84, speed: 26, path: "border-[#D6E0FA]", bodies: [
    { kind: "chip", label: "FastAPI", cls: "bg-[#1F4FE0] text-white" },
    { kind: "chip", label: "Next.js", cls: "bg-[#0B1530] text-white" },
    { kind: "chip", label: "PostgreSQL", cls: "bg-white text-[#1F4FE0] border-[1.5px] border-[#1F4FE0]" },
  ] },
  // Ceinture extérieure : de petits astres.
  { r: 345, tiltX: 12, tiltZ: -24, speed: -6, path: "border-transparent", bodies: [
    { kind: "dot", size: 10 }, { kind: "dot", size: 6 }, { kind: "dot", size: 8 }, { kind: "dot", size: 5 },
  ] },
]

type Item = { name: string; image: string }
type Counter = { yaw: MotionValue<number>; pitch: MotionValue<number> }

/** Annule la rotation du système (glissée à la main) pour que l'élément reste face à l'écran. */
function FaceCamera({ g, children }: { g: Counter; children: React.ReactNode }) {
  return (
    <motion.div className="p3" style={{ rotateY: g.yaw }}>
      <motion.div className="p3" style={{ rotateX: g.pitch }}>{children}</motion.div>
    </motion.div>
  )
}

function BodyView({ b, items }: { b: Body; items: Item[] }) {
  if (b.kind === "project") {
    const p = items[b.slot]
    if (!p) return null
    return (
      <a
        href="#projects"
        draggable={false}
        aria-label={p.name}
        className="absolute block overflow-hidden rounded-xl border-[3px] border-white shadow-[0_16px_36px_rgba(11,42,134,.28)]"
        style={{ width: b.w, height: b.h, left: -b.w / 2, top: -b.h / 2 }}
      >
        <Image src={p.image} alt="" fill draggable={false} sizes={`${b.w}px`} className="object-cover object-left-top" />
      </a>
    )
  }
  if (b.kind === "chip") {
    return <span className={`font-code absolute -left-[50px] -top-[14px] flex h-7 w-[100px] items-center justify-center rounded-full text-xs shadow-md ${b.cls}`}>{b.label}</span>
  }
  return (
    <span
      className="absolute rounded-full bg-[radial-gradient(circle_at_30%_30%,#9DB3F2,#1F4FE0)] shadow-[0_0_14px_rgba(31,79,224,.55)]"
      style={{ width: b.size, height: b.size, left: -b.size / 2, top: -b.size / 2 }}
    />
  )
}

/** Une orbite : son plan incliné, son anneau, et ses astres qui tournent dessus. */
function Ring({ cfg, time, g, items }: { cfg: OrbitCfg; time: MotionValue<number>; g: Counter; items: Item[] }) {
  const spin = useTransform(time, (t) => t * cfg.speed)
  const unspin = useTransform(time, (t) => -t * cfg.speed)
  const plane = `rotateZ(${cfg.tiltZ}deg) rotateX(${cfg.tiltX}deg)`
  const unplane = `rotateX(${-cfg.tiltX}deg) rotateZ(${-cfg.tiltZ}deg)`
  const step = 360 / cfg.bodies.length

  return (
    <div className="p3" style={{ transform: plane }}>
      <div aria-hidden className={`absolute rounded-full border ${cfg.path}`} style={{ width: cfg.r * 2, height: cfg.r * 2, left: -cfg.r, top: -cfg.r, transform: "rotateX(90deg)" }} />
      <motion.div className="p3" style={{ rotateY: spin }}>
        {cfg.bodies.map((b, k) => (
          <div key={k} className="p3" style={{ transform: `rotateY(${k * step + cfg.r}deg) translateZ(${cfg.r}px) rotateY(${-(k * step + cfg.r)}deg)` }}>
            <motion.div className="p3" style={{ rotateY: unspin }}>
              <div className="p3" style={{ transform: unplane }}>
                <FaceCamera g={g}>
                  <BodyView b={b} items={items} />
                </FaceCamera>
              </div>
            </motion.div>
          </div>
        ))}
      </motion.div>
    </div>
  )
}

/** Le système : on l'attrape et on le fait pivoter dans tous les sens ; il garde son élan puis se repose. */
export function Orbit({ items, portrait }: { items: Item[]; portrait: string }) {
  const reduced = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const time = useMotionValue(0)
  const yaw = useMotionValue(0)
  const pitch = useMotionValue(PITCH)
  const g: Counter = { yaw: useTransform(yaw, (v) => -v), pitch: useTransform(pitch, (v) => -v) }
  const drag = useRef({ on: false, x: 0, y: 0, t: 0, moved: 0 })
  const vel = useRef({ yaw: YAW_SPEED, pitch: 0 })

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, e.contentRect.width / DESIGN)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useAnimationFrame((_, delta) => {
    const dt = Math.min(delta, 64) / 1000
    if (!reduced) time.set(time.get() + dt)
    if (drag.current.on) return
    const k = Math.min(1, dt * 1.6)
    // Inertie : la vitesse du lancer s'éteint, la dérive de repos revient, l'inclinaison retrouve sa place.
    vel.current.yaw += ((reduced ? 0 : YAW_SPEED) - vel.current.yaw) * k
    vel.current.pitch *= 1 - k
    yaw.set(yaw.get() + vel.current.yaw * dt)
    const p = pitch.get() + vel.current.pitch * dt
    pitch.set(p + (PITCH - p) * Math.min(1, dt * 1.2))
  })

  const onDown = (e: React.PointerEvent) => {
    drag.current = { on: true, x: e.clientX, y: e.clientY, t: e.timeStamp, moved: 0 }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d.on) return
    const dx = ((e.clientX - d.x) * 0.4) / scale
    const dy = ((e.clientY - d.y) * 0.4) / scale
    const dt = Math.max(8, e.timeStamp - d.t) / 1000
    yaw.set(yaw.get() + dx)
    pitch.set(Math.max(-60, Math.min(45, pitch.get() - dy)))
    vel.current = { yaw: vel.current.yaw * 0.5 + (dx / dt) * 0.5, pitch: vel.current.pitch * 0.5 + (-dy / dt) * 0.5 }
    d.moved += Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y)
    d.x = e.clientX
    d.y = e.clientY
    d.t = e.timeStamp
  }
  const onUp = () => {
    drag.current.on = false
    const clamp = (v: number) => Math.max(-540, Math.min(540, v))
    vel.current = { yaw: clamp(vel.current.yaw), pitch: clamp(vel.current.pitch) / 3 }
  }

  const height = DESIGN * scale * 0.86
  return (
    <div ref={box} className="relative w-full select-none" style={{ height }}>
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[110%] w-[110%] -translate-x-1/2 -translate-y-1/2 animate-[halo_6s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle,#EAF0FF_0%,rgba(234,240,255,0)_60%)]" />
      <div
        role="img"
        aria-label="Mes projets en orbite autour de mon portrait, comme un système solaire. Faites glisser dans tous les sens pour le faire pivoter."
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        // Après un glissement, on n'ouvre pas la carte sur laquelle on a relâché.
        onClickCapture={(e) => { if (drag.current.moved > 6) { e.preventDefault(); e.stopPropagation() } }}
        className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
      >
        <div className="absolute left-1/2 top-1/2" style={{ perspective: 1400, transform: `scale(${scale})` }}>
          <motion.div className="p3" style={{ rotateX: pitch }}>
            <motion.div className="p3" style={{ rotateY: yaw }}>
              {ORBITS.map((cfg, i) => <Ring key={i} cfg={cfg} time={time} g={g} items={items} />)}
              {/* Le soleil : le portrait, au centre exact de toutes les orbites. */}
              <FaceCamera g={g}>
                <div className="absolute -left-[92px] -top-[92px] h-[184px] w-[184px] overflow-hidden rounded-full border-4 border-[#1F4FE0] bg-white shadow-[0_0_0_10px_rgba(31,79,224,.08),0_18px_46px_rgba(31,79,224,.35)]">
                  <Image src={portrait} alt="Portrait d'Elvis Houssou" fill priority draggable={false} sizes="184px" className="object-cover object-top" />
                </div>
              </FaceCamera>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
