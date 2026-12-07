"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { projects } from "@/data/moks"
import { cn, projectSlug, splitTitle } from "@/lib/utils"
import { SwipeGallery } from "./swipe-stack"

const entryNo = (i: number) => String(projects.length - i).padStart(3, "0")

/** 01 · Registre : la liste des projets à gauche, la pile de captures du projet choisi à droite. */
export function Projects() {
  const [sel, setSel] = useState(0)
  const panel = useRef<HTMLDivElement>(null)
  const choose = (i: number) => {
    setSel(i)
    // Sur mobile la galerie est au-dessus de la liste : on y remonte pour montrer le projet choisi.
    if (window.innerWidth < 1024) panel.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }
  const cur = projects[sel]
  const { name } = splitTitle(cur.title)

  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-14 lg:py-24 lg:pl-28 lg:pr-24">
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
          <span className="font-code align-top text-base text-[#1F4FE0]">01 </span>Registre des projets
        </h2>
        <p className="font-code text-xs text-[#3A4566]">CLIQUEZ UNE ENTRÉE · DU PLUS RÉCENT AU PLUS ANCIEN</p>
      </div>

      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,540px)]">
        <ol className="border-t-[1.5px] border-[#0B1530]">
          {projects.map((p, i) => {
            const t = splitTitle(p.title)
            const on = i === sel
            return (
              <li key={p.title}>
                <button
                  type="button"
                  onClick={() => choose(i)}
                  aria-pressed={on}
                  className={cn(
                    "grid w-full grid-cols-[48px_minmax(0,1fr)_24px] items-center gap-2 border-b border-[#D6E0FA] px-3 py-5 text-left transition-colors sm:grid-cols-[56px_minmax(0,1fr)_28px]",
                    on ? "bg-[#EEF3FF]" : "hover:bg-[#F3F6FF]",
                  )}
                >
                  <span className="font-code text-[13px] text-[#1F4FE0]">{entryNo(i)}</span>
                  <span className={cn("font-display text-xl font-medium tracking-tight sm:text-2xl", on && "text-[#1F4FE0]")}>
                    {t.name}
                    <span className="block font-sans text-sm font-normal tracking-normal text-[#3A4566]">
                      {t.kind || p.technologies.slice(0, 3).join(" · ")}
                      {p.images.length > 0 && ` · ${p.images.length} ${p.images.length > 1 ? "captures" : "capture"}`}
                    </span>
                  </span>
                  <span className={cn("text-xl", on ? "text-[#1F4FE0]" : "text-[#0B1530]")}>↗</span>
                </button>
              </li>
            )
          })}
        </ol>

        <div ref={panel} className="order-first scroll-mt-6 lg:order-none lg:sticky lg:top-10">
        <motion.div key={sel} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          {cur.images.length > 0 ? (
            <SwipeGallery key={cur.title} items={cur.images} alt={name} className="mr-8 mt-6 aspect-[16/10] sm:mr-10" />
          ) : (
            <div className="mt-6 flex aspect-[16/10] items-end rounded-2xl bg-[#0B2A86] p-7 text-white">
              <p className="font-display text-5xl font-bold tracking-tight">{name}</p>
            </div>
          )}
          <p className="font-code mt-7 text-xs text-[#1F4FE0]">ENTRÉE {entryNo(sel)}</p>
          <h3 className="font-display mt-1 text-3xl font-bold tracking-tight">{name}</h3>
          <p className="mt-2 leading-relaxed text-[#3A4566]">{cur.description}</p>
          <p className="font-code mt-4 text-xs uppercase text-[#1F4FE0]">{cur.technologies.join(" · ")}</p>
          <Link href={`/projets/${projectSlug(cur.title)}`} className="mt-6 inline-block rounded-full bg-[#0B1530] px-6 py-3.5 font-semibold text-white transition-colors hover:bg-[#1F4FE0]">
            Entrer dans le projet →
          </Link>
        </motion.div>
        </div>
      </div>
    </section>
  )
}
