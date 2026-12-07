"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { motion, useScroll, useSpring } from "framer-motion"
import { Home, ListOrdered, Route, Layers, Send } from "lucide-react"
import { cn } from "@/lib/utils"

const links = [
  { id: "projects", n: "01", label: "Registre", icon: ListOrdered },
  { id: "experience", n: "02", label: "Parcours", icon: Route },
  { id: "stack", n: "03", label: "Stack", icon: Layers },
  { id: "footer", n: "04", label: "Contact", icon: Send },
]

/** Menu flottant : barre verticale à gauche sur ordinateur, pilule en haut sur mobile. */
export function Header() {
  const [active, setActive] = useState<string | null>(null)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    )
    links.forEach((l) => {
      const el = document.getElementById(l.id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    // Mobile : barre du bas, comme une application. Ordinateur : barre flottante verticale à gauche.
    // Le placement (translate) reste sur l'enveloppe : Motion écrit son propre transform sur la barre.
    <div className="fixed inset-x-0 bottom-0 z-40 lg:inset-x-auto lg:bottom-auto lg:left-6 lg:top-1/2 lg:-translate-y-1/2">
      <motion.nav
        aria-label="Navigation principale"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 26, delay: 0.3 }}
        className="flex items-stretch justify-around border-t border-[#D6E0FA] bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-[0_-10px_30px_rgba(11,42,134,.08)] backdrop-blur-xl
                   lg:w-[72px] lg:flex-col lg:items-center lg:justify-start lg:gap-2.5 lg:rounded-[36px] lg:border lg:px-0 lg:py-3.5 lg:shadow-[0_20px_50px_rgba(11,42,134,.14)]"
      >
        <Link href="/#hero" aria-label="Accueil" className="font-display hidden h-[46px] w-[46px] items-center justify-center rounded-[14px] bg-[#0B1530] text-base font-bold text-white lg:flex">
          EH
        </Link>
        <Link href="/#hero" className="flex min-w-14 flex-col items-center gap-0.5 rounded-2xl px-2 py-1 text-[10px] font-medium text-[#3A4566] lg:hidden">
          <Home size={21} />
          Accueil
        </Link>
        <span aria-hidden className="hidden lg:my-1 lg:block lg:h-px lg:w-7 lg:bg-[#D6E0FA]" />
        {links.map(({ id, n, label, icon: Icon }) => {
          const on = active === id
          return (
            <a
              key={id}
              href={`/#${id}`}
              aria-label={`${n} ${label}`}
              aria-current={on ? "true" : undefined}
              className={cn(
                "group relative flex min-w-14 flex-col items-center gap-0.5 rounded-2xl px-2 py-1 text-[10px] font-medium transition-colors",
                "lg:h-[46px] lg:w-[46px] lg:min-w-0 lg:justify-center lg:rounded-full lg:p-0",
                on ? "text-[#1F4FE0] lg:text-white" : "text-[#3A4566] hover:text-[#1F4FE0]",
              )}
            >
              {/* La pastille active glisse d'un lien à l'autre. */}
              {on && (
                <motion.span
                  layoutId="nav-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-2xl bg-[#EEF3FF] lg:rounded-full lg:bg-[#1F4FE0]"
                />
              )}
              <Icon size={21} strokeWidth={2} className="relative lg:h-[19px] lg:w-[19px]" />
              <span className="relative lg:hidden">{label}</span>
              <span
                className={cn(
                  "font-code pointer-events-none absolute left-[58px] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-[#0B1530] px-3 py-1.5 text-xs text-white transition-opacity lg:block",
                  on ? "opacity-100" : "opacity-0 group-hover:opacity-100",
                )}
              >
                {n} {label}
              </span>
            </a>
          )
        })}
        <span aria-hidden className="hidden lg:my-1 lg:block lg:h-px lg:w-7 lg:bg-[#D6E0FA]" />
        <div aria-hidden className="relative hidden h-[90px] w-1 overflow-hidden rounded bg-[#EEF3FF] lg:block">
          <motion.div className="absolute inset-0 origin-top rounded bg-[#1F4FE0]" style={{ scaleY: progress }} />
        </div>
        <span aria-label="Disponible" className="mt-1 hidden h-2.5 w-2.5 animate-[pulse-ring_2s_infinite] rounded-full bg-[#1F4FE0] lg:block" />
      </motion.nav>
    </div>
  )
}
