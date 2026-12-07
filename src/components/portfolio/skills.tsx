"use client"

import { motion } from "framer-motion"
import { MonitorSmartphone, Server, Database, Rocket, ArrowRight } from "lucide-react"
import { requestPath, type Tech } from "@/data/stack"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"

const stepIcons = [MonitorSmartphone, Server, Database, Rocket]
const looks = [
  { card: "bg-white border-[#D6E0FA]", sub: "text-[#3A4566]", line: "border-[#EEF3FF]", icon: "bg-[#EEF3FF] text-[#1F4FE0]" },
  { card: "bg-[#1F4FE0] border-[#1F4FE0] text-white", sub: "text-[#D3DDFB]", line: "border-white/20", icon: "bg-white/15 text-white" },
  { card: "bg-white border-[#D6E0FA]", sub: "text-[#3A4566]", line: "border-[#EEF3FF]", icon: "bg-[#EEF3FF] text-[#1F4FE0]" },
  { card: "bg-[#0B1530] border-[#0B1530] text-white", sub: "text-[#A9BCF5]", line: "border-white/10", icon: "bg-white/10 text-white" },
]

/** Logo officiel d'une techno, en blanc sur sa couleur de marque. */
export function TechIcon({ tech, size = 34 }: { tech: Tech; size?: number }) {
  return (
    <span aria-hidden className="flex flex-none items-center justify-center rounded-[9px]" style={{ width: size, height: size, background: tech.color }}>
      <span
        className="block bg-white"
        style={{ width: size * 0.56, height: size * 0.56, mask: `url(${tech.icon}) center / contain no-repeat`, WebkitMask: `url(${tech.icon}) center / contain no-repeat` }}
      />
    </span>
  )
}

/** 03 · Le trajet d'une requête : chaque étape sort de derrière la précédente puis se met en place. */
export function Skills() {
  const isMobile = useIsMobile()

  return (
    <section id="stack" className="mx-auto max-w-6xl scroll-mt-10 px-6 py-24 lg:pl-28 lg:pr-24">
      <div className="mb-10 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
          <span className="font-code align-top text-base text-[#1F4FE0]">03 </span>Le trajet d&apos;une requête
        </h2>
        <p className="font-code text-xs text-[#3A4566]">MA STACK, DANS L&apos;ORDRE OÙ ELLE TRAVAILLE</p>
      </div>

      <motion.ol initial="hidden" whileInView="shown" viewport={{ once: true, margin: "-15%" }} className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {requestPath.map((step, k) => {
          const Icon = stepIcons[k]
          const look = looks[k]
          const start = k * 0.6
          return (
            <motion.li
              key={step.title}
              variants={{
                hidden: k === 0 ? { opacity: 0, scale: 0.9 } : isMobile ? { opacity: 0, y: "-40%", scale: 0.92 } : { opacity: 0, x: "-105%", scale: 0.92 },
                shown: { opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: 0.8, delay: start, ease: [0.2, 0.8, 0.2, 1] } },
              }}
              className="relative"
              style={{ zIndex: 10 - k }}
            >
              <div className={cn("h-full rounded-[20px] border-[1.5px] p-5 shadow-[0_24px_50px_rgba(11,42,134,.12)]", look.card)}>
                <div className="mb-1.5 flex items-center gap-3">
                  <span className={cn("flex h-[42px] w-[42px] items-center justify-center rounded-xl", look.icon)}><Icon size={20} /></span>
                  <span>
                    <span className={cn("font-code block text-[11px]", look.sub)}>ÉTAPE {k + 1}</span>
                    <span className="text-xl font-semibold">{step.title}</span>
                  </span>
                </div>
                <p className={cn("mb-3 text-[13px]", look.sub)}>{step.lead}</p>
                <ul>
                  {step.techs.map((t, j) => (
                    <motion.li
                      key={t.name}
                      variants={{ hidden: { opacity: 0, y: 10 }, shown: { opacity: 1, y: 0, transition: { duration: 0.4, delay: start + 0.45 + j * 0.07 } } }}
                      className={cn("flex items-center gap-2.5 border-t py-2", look.line)}
                    >
                      <TechIcon tech={t} />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{t.name}</span>
                        <span className={cn("block text-xs", look.sub)}>{t.role}</span>
                      </span>
                    </motion.li>
                  ))}
                </ul>
              </div>
              {k < requestPath.length - 1 && (
                <motion.span
                  aria-hidden
                  variants={{ hidden: { opacity: 0, scale: 0.5 }, shown: { opacity: 1, scale: 1, transition: { delay: start + 0.7 } } }}
                  className="absolute -right-[27px] top-7 z-20 hidden h-[34px] w-[34px] items-center justify-center rounded-full bg-[#1F4FE0] text-white shadow-[0_0_0_5px_#fff] lg:flex"
                >
                  <ArrowRight size={16} />
                </motion.span>
              )}
            </motion.li>
          )
        })}
      </motion.ol>
    </section>
  )
}
