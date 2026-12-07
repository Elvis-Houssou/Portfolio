import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** "Soon Ledger — Suivi des engagements" → { name, kind } */
export function splitTitle(title: string) {
  const [name, kind] = title.split(" — ")
  return { name, kind: kind ?? "" }
}

/** Adresse de la page projet : "Soon Ledger — …" → "soon-ledger" */
export function projectSlug(title: string) {
  return splitTitle(title).name
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

export const isVideo = (src: string) => src.endsWith(".mp4")
