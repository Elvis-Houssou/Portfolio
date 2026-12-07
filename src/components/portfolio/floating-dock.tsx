'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, LayoutGroup, useSpring, useTransform, useMotionValue, type MotionValue } from 'framer-motion'
import { contacts } from '@/data/moks'

type Contact = typeof contacts[0]

// Chaque icône a son propre ressort et son propre retard : elles voyagent une à une, pas en bloc.
const travel = (i: number) => ({ type: 'spring' as const, stiffness: 140, damping: 19, mass: 0.9, delay: i * 0.08 })

/**
 * Une icône de contact. La même `layoutId` existe à droite de l'écran et dans le pied de page :
 * quand l'une disparaît et que l'autre apparaît, Motion fait voyager l'icône de l'une à l'autre.
 * La tuile garde la même taille dans les deux états, donc le voyage est une simple translation (aucune déformation).
 */
function DockIcon({ contact, i, landed, mouseY, enter }: {
  contact: Contact; i: number; landed: boolean; mouseY: MotionValue<number>; enter: boolean
}) {
  const Icon = contact.icon
  const ref = useRef<HTMLAnchorElement>(null)
  const [hovered, setHovered] = useState(false)

  // Grossissement au survol, seulement quand le dock flotte.
  const distance = useTransform(mouseY, (val) => {
    if (landed || !ref.current) return Infinity
    const r = ref.current.getBoundingClientRect()
    return Math.abs(val - (r.top + r.height / 2))
  })
  const scale = useSpring(useTransform(distance, [0, 60, 120], [1.3, 1.12, 1]), { stiffness: 320, damping: 26 })

  return (
    <motion.a
      ref={ref}
      href={contact.href}
      target={contact.id !== 'phone' && contact.id !== 'email' ? '_blank' : undefined}
      rel="noopener noreferrer"
      aria-label={contact.label}
      layoutId={`dock-${contact.id}`}
      layout="position"
      initial={enter ? { opacity: 0, x: 40 } : false}
      animate={{ opacity: 1, x: 0 }}
      transition={{ ...travel(i), layout: travel(i) }}
      whileHover={landed ? { y: -5 } : undefined}
      whileTap={{ scale: 0.9 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={landed ? undefined : { scale }}
      className="pointer-events-auto relative flex h-9 w-9 items-center justify-center lg:h-11 lg:w-11"
    >
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl lg:h-11 lg:w-11 lg:rounded-[14px] bg-gradient-to-br ${contact.color} shadow-lg ${contact.shadow}`}>
        <Icon size={17} className="text-white" />
      </span>
      {landed ? (
        <motion.span
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 + i * 0.08 }}
          className="absolute top-full mt-1.5 whitespace-nowrap text-[11px] font-medium text-[#0B1530]"
        >
          {contact.label}
        </motion.span>
      ) : (
        <AnimatePresence>
          {hovered && (
            <motion.span
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 6 }}
              transition={{ duration: 0.14 }}
              className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-lg bg-[#0B1530] px-2.5 py-1 text-xs font-semibold text-white shadow-lg"
            >
              {contact.label}
            </motion.span>
          )}
        </AnimatePresence>
      )}
    </motion.a>
  )
}

/** Contacts flottants à droite ; ils descendent se poser un par un dans le pied de page (#dock-slot). */
export function FloatingDock() {
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const [landed, setLanded] = useState(false)
  const [entered, setEntered] = useState(false)
  const mouseY = useMotionValue(Infinity)

  useEffect(() => {
    setSlot(document.getElementById('dock-slot'))
    const t = setTimeout(() => setEntered(true), 1200)
    const footer = document.querySelector('footer')
    const observer = new IntersectionObserver(([e]) => setLanded(e.isIntersecting), { threshold: 0.35 })
    if (footer) observer.observe(footer)
    return () => { clearTimeout(t); observer.disconnect() }
  }, [])

  const icons = (isLanded: boolean) =>
    contacts.map((c, i) => <DockIcon key={c.id} contact={c} i={i} landed={isLanded} mouseY={mouseY} enter={!entered && !isLanded} />)

  return (
    <LayoutGroup id="dock">
      {landed && slot ? (
        createPortal(<nav aria-label="Contacts" className="flex gap-7 pb-6 lg:gap-6">{icons(true)}</nav>, slot)
      ) : (
        // Simple colonne de placement, sans fond : seules les icônes sont visibles et bougent.
        <aside
          aria-label="Me contacter"
          onMouseMove={(e) => mouseY.set(e.clientY)}
          onMouseLeave={() => mouseY.set(Infinity)}
          className="pointer-events-none fixed right-2 top-1/2 z-30 flex -translate-y-1/2 flex-col gap-2.5 lg:right-6 lg:gap-3"
        >
          {icons(false)}
        </aside>
      )}
    </LayoutGroup>
  )
}
