"use client"

import { motion } from "framer-motion"
import { timelineItems } from "@/data/moks"

/** 02 · Parcours : chapitre bleu profond, ligne de temps qui se trace. */
export function Experience() {
  return (
    <section id="experience" className="scroll-mt-0 bg-[#0B2A86] text-white">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-24 lg:grid-cols-[340px_minmax(0,1fr)] lg:pl-28 lg:pr-24">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="font-code text-xs text-[#A9BCF5]">CHAPITRE</p>
          <p className="font-display text-[160px] font-bold leading-[.85] tracking-[-.06em] lg:text-[220px]">02</p>
          <h2 className="font-display mt-4 text-4xl font-medium">Parcours</h2>
        </div>
        <ol className="relative pl-10">
          <motion.span
            aria-hidden
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 1.6, ease: [0.7, 0, 0.2, 1] }}
            className="absolute bottom-2 left-1.5 top-2 w-0.5 origin-top bg-white"
          />
          {timelineItems.map((it, i) => (
            <motion.li
              key={it.title}
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-15%" }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className="relative pb-10 last:pb-0"
            >
              <span aria-hidden className={`absolute -left-10 top-1.5 h-3.5 w-3.5 rounded-full ${i === 0 ? "bg-white shadow-[0_0_0_6px_rgba(255,255,255,.2)]" : "border-2 border-white bg-[#0B2A86]"}`} />
              <p className="font-code mb-1.5 text-xs uppercase text-[#A9BCF5]">{it.period}</p>
              <h3 className="text-2xl font-semibold">{it.title} · {it.subtitle}</h3>
              {Array.isArray(it.description) ? (
                <ul className="mt-2 space-y-1.5 text-[15px] leading-relaxed text-[#D3DDFB]">
                  {it.description.map((d) => <li key={d}>{d}</li>)}
                </ul>
              ) : (
                <p className="mt-2 text-[15px] leading-relaxed text-[#D3DDFB]">{it.description}</p>
              )}
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}
