import { Orbit } from "./orbit"
import { projects } from "@/data/moks"
import { splitTitle } from "@/lib/utils"

// Projets avec au moins une image, pour l'orbite.
const orbitItems = projects
  .map((p) => ({ name: splitTitle(p.title).name, image: p.images.find((s) => !s.endsWith(".mp4")) }))
  .filter((p): p is { name: string; image: string } => !!p.image)
  .slice(0, 5)

export function Hero() {
  const first = "ELVIS".split("")
  const last = "HOUSSOU".split("")
  return (
    <section id="hero" className="relative overflow-hidden pt-12 lg:pt-16">
      <div className="mx-auto grid max-w-[1360px] items-center gap-6 px-6 lg:min-h-[100svh] lg:grid-cols-[minmax(0,1fr)_520px] xl:grid-cols-[minmax(0,1fr)_640px] lg:pl-28 lg:pr-24">
        <div>
          <p className="font-code mb-6 text-xs tracking-wide text-[#3A4566]">ELVIS HOUSSOU — DÉVELOPPEUR FULL-STACK · ABIDJAN</p>
          <h1 className="sr-only">Elvis Houssou, développeur full-stack</h1>
          <div aria-hidden className="font-display whitespace-nowrap text-[40px] font-bold leading-[1.14] tracking-tight [perspective:600px] sm:text-6xl">
            {first.map((c, i) => (
              <span key={`f${i}`} className="flap mr-[5px] rounded-lg bg-[#1F4FE0] px-2 text-white" style={{ animationDelay: `${i * 0.05}s` }}>{c}</span>
            ))}
            <br />
            {last.map((c, i) => (
              <span key={`l${i}`} className="flap mr-[5px] rounded-lg bg-[#0B1530] px-2 text-white" style={{ animationDelay: `${0.3 + i * 0.05}s` }}>{c}</span>
            ))}
          </div>
          <p className="font-display mt-9 text-4xl font-medium leading-[1.05] tracking-tight sm:text-[46px]">
            <span className="block overflow-hidden"><span className="rise" style={{ animationDelay: ".7s" }}>J&apos;écris des systèmes</span></span>
            <span className="block overflow-hidden"><span className="rise text-[#1F4FE0]" style={{ animationDelay: ".82s" }}>qui tiennent parole.</span></span>
          </p>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-[#3A4566]">
            APIs FastAPI, interfaces Next.js, bases PostgreSQL. Chaque projet est consigné ici comme une écriture : daté, prouvé, vérifiable.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#projects" className="rounded-full bg-[#1F4FE0] px-6 py-3.5 font-semibold text-white transition-colors hover:bg-[#0B2A86]">Ouvrir le registre ↓</a>
            <a href="#footer" className="rounded-full border-[1.5px] border-[#1F4FE0] px-6 py-3.5 font-semibold text-[#1F4FE0] transition-colors hover:bg-[#EEF3FF]">Me contacter</a>
          </div>
        </div>
        <div className="-mx-6 lg:mx-0">
          <Orbit items={orbitItems} portrait="/images/elvis-houssou.png" />
        </div>
      </div>
    </section>
  )
}
