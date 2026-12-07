/** Pied de page : le dock de contacts flottant vient se poser dans #dock-slot (voir floating-dock.tsx). */
export function Footer() {
  return (
    <footer id="footer" className="border-t border-[#D6E0FA] bg-[#F3F6FF]">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 pb-28 pt-14 lg:pb-14 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:pl-28 lg:pr-24">
        <div>
          <p className="font-code mb-2 text-xs text-[#1F4FE0]">04 · CONTACT · ENTRÉE SUIVANTE</p>
          <p className="font-display text-3xl font-medium tracking-tight">
            Écrivons la prochaine <span className="text-[#1F4FE0]">entrée ensemble.</span>
          </p>
          <p className="mt-3 flex items-center gap-2 text-sm text-[#3A4566]">
            <span className="h-2 w-2 animate-[pulse-ring_2s_infinite] rounded-full bg-[#1F4FE0]" />
            Disponible · Abidjan · réponse sous 24 h
          </p>
        </div>
        <div id="dock-slot" className="flex min-h-[96px] justify-center" />
        <div className="font-code space-y-1 text-xs leading-6 text-[#3A4566] lg:text-right">
          <p>ELVIS HOUSSOU · DÉVELOPPEUR FULL-STACK</p>
          <p>© {new Date().getFullYear()} · houssouelvis@gmail.com</p>
          <a href="#" className="text-[#1F4FE0] hover:text-[#0B2A86]">Retour en haut ↑</a>
        </div>
      </div>
    </footer>
  )
}
