import { Header } from "@/components/portfolio/header"
import { Hero } from "@/components/portfolio/hero"
import { Skills } from "@/components/portfolio/skills"
import { Projects } from "@/components/portfolio/projects"
import { Experience } from "@/components/portfolio/experience"
import { Footer } from "@/components/portfolio/footer"
import { FloatingDock } from "@/components/portfolio/floating-dock"

export default function Home() {
  return (
    <>
      <Header />
      <main className="w-full overflow-x-clip">
        <Hero />
        <Projects />
        <Experience />
        <Skills />
      </main>
      <Footer />
      <FloatingDock />
    </>
  )
}
