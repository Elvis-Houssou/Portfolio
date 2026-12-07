import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { projects } from "@/data/moks"
import { techByName } from "@/data/stack"
import { isVideo, projectSlug, splitTitle } from "@/lib/utils"
import { Header } from "@/components/portfolio/header"
import { Footer } from "@/components/portfolio/footer"
import { FloatingDock } from "@/components/portfolio/floating-dock"
import { SwipeGallery } from "@/components/portfolio/swipe-stack"
import { TechIcon } from "@/components/portfolio/skills"

type Props = { params: Promise<{ slug: string }> }

const find = (slug: string) => {
  const i = projects.findIndex((p) => projectSlug(p.title) === slug)
  return i < 0 ? null : { p: projects[i], i }
}

export function generateStaticParams() {
  return projects.map((p) => ({ slug: projectSlug(p.title) }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const hit = find((await params).slug)
  if (!hit) return {}
  return { title: splitTitle(hit.p.title).name, description: hit.p.description }
}

export default async function ProjectPage({ params }: Props) {
  const hit = find((await params).slug)
  if (!hit) notFound()
  const { p, i } = hit
  const { name, kind } = splitTitle(p.title)
  const no = String(projects.length - i).padStart(3, "0")
  const next = projects[(i + 1) % projects.length]
  const nextNo = String(projects.length - ((i + 1) % projects.length)).padStart(3, "0")
  const lead = p.images.find(isVideo) ?? p.images[0]
  const poster = p.images.find((s) => !isVideo(s))

  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-6 pb-24 pt-10 lg:pl-28 lg:pr-24 lg:pt-12">
        <Link href="/#projects" className="font-code text-[13px] text-[#1F4FE0] hover:text-[#0B2A86]">← Registre / Entrée {no}</Link>

        <header className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
          <div>
            <p className="font-code mb-3 text-xs uppercase text-[#1F4FE0]">Entrée n° {no}{kind && ` · ${kind}`}</p>
            <h1 className="font-display text-6xl font-bold leading-[.95] tracking-[-.05em] sm:text-8xl">
              <span className="block overflow-hidden"><span className="rise">{name}</span></span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#3A4566]">{p.description}</p>
          </div>
          <dl className="grid grid-cols-[90px_1fr] gap-y-3 border-t-[1.5px] border-[#0B1530] pt-4 text-sm">
            <dt className="font-code text-[#3A4566]">Stack</dt>
            <dd>{p.technologies.slice(0, 4).join(" · ")}</dd>
            {p.link && (<><dt className="font-code text-[#3A4566]">Site</dt><dd><a href={p.link} target="_blank" rel="noopener noreferrer" className="text-[#1F4FE0] hover:text-[#0B2A86]">{p.link.replace(/^https?:\/\//, "")} ↗</a></dd></>)}
            {p.github && (<><dt className="font-code text-[#3A4566]">Code</dt><dd><a href={p.github} target="_blank" rel="noopener noreferrer" className="text-[#1F4FE0] hover:text-[#0B2A86]">GitHub ↗</a></dd></>)}
          </dl>
        </header>

        {lead && (
          <div className="relative mt-14 aspect-video overflow-hidden rounded-3xl bg-[#0B1530] shadow-[0_40px_90px_rgba(11,42,134,.28)]">
            {isVideo(lead) ? (
              <video src={lead} poster={poster} controls muted playsInline preload="metadata" className="h-full w-full object-cover" aria-label={`Visite de ${name}`} />
            ) : (
              <Image src={lead} alt={`${name}, écran principal`} fill priority sizes="(min-width:1024px) 1000px, 100vw" className="object-cover object-left-top" />
            )}
          </div>
        )}

        <section className="mt-20 grid gap-10 lg:grid-cols-[320px_minmax(0,1fr)]">
          <h2 className="font-display text-4xl font-medium tracking-tight">Le projet</h2>
          <p className="text-[17px] leading-relaxed text-[#3A4566]">{p.longDescription}</p>
        </section>

        {p.highlights.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display mb-6 text-4xl font-medium tracking-tight">Ce qu&apos;il fait</h2>
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {p.highlights.map((h, k) => (
                <li key={h} className={k === 0 ? "rounded-[20px] bg-[#1F4FE0] p-6 text-white" : "rounded-[20px] bg-[#F3F6FF] p-6"}>
                  <span className={`font-code text-xs ${k === 0 ? "text-[#C9D6FB]" : "text-[#1F4FE0]"}`}>{String(k + 1).padStart(2, "0")}</span>
                  <p className="mt-2 leading-relaxed">{h}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {p.images.length > 0 && (
          <section className="mt-20">
            <h2 className="font-display mb-8 text-4xl font-medium tracking-tight">Les écrans</h2>
            <SwipeGallery items={p.images} alt={name} className="mr-10 mt-6 aspect-[16/10] max-w-4xl" />
          </section>
        )}

        <section className="mt-20">
          <h2 className="font-display mb-6 text-4xl font-medium tracking-tight">Sous le capot</h2>
          <ul className="flex flex-wrap gap-3">
            {p.technologies.map((name) => {
              const tech = techByName(name)
              return (
                <li key={name} className="flex items-center gap-2.5 rounded-full border border-[#D6E0FA] py-1.5 pl-1.5 pr-4 text-sm font-medium">
                  {tech ? <TechIcon tech={tech} size={30} /> : <span aria-hidden className="font-code flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#EEF3FF] text-[11px] text-[#1F4FE0]">{name.slice(0, 2)}</span>}
                  {name}
                </li>
              )
            })}
          </ul>
        </section>

        <Link href={`/projets/${projectSlug(next.title)}`} className="mt-24 flex items-center justify-between rounded-[28px] bg-[#0B2A86] px-8 py-10 text-white transition-colors hover:bg-[#1F4FE0] sm:px-12">
          <span>
            <span className="font-code block text-xs text-[#A9BCF5]">ENTRÉE SUIVANTE · N° {nextNo}</span>
            <span className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{splitTitle(next.title).name}</span>
          </span>
          <span aria-hidden className="text-4xl">→</span>
        </Link>
      </main>
      <Footer />
      <FloatingDock />
    </>
  )
}
