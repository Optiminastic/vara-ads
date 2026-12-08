import { Lora, Merriweather, Open_Sans, Poppins, Roboto, Ubuntu } from 'next/font/google'

import type { AdFont } from '@/components/ssp/inventory/types'

// Self-hosted at build time by next/font; only loaded where this module is used (the in-article editor).
const lora = Lora({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const openSans = Open_Sans({ subsets: ['latin'], weight: ['300', '400'], display: 'swap' })
const ubuntu = Ubuntu({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const roboto = Roboto({ subsets: ['latin'], weight: ['300', '400'], display: 'swap' })
const merriweather = Merriweather({ subsets: ['latin'], weight: ['400'], display: 'swap' })
const poppins = Poppins({ subsets: ['latin'], weight: ['400'], display: 'swap' })

export interface FontFace {
  fontFamily: string
  fontWeight: number
}

const FACES: Record<AdFont, FontFace> = {
  SITE: { fontFamily: 'inherit', fontWeight: 400 },
  ARIAL: { fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 400 },
  VERDANA: { fontFamily: 'Verdana, Geneva, sans-serif', fontWeight: 400 },
  TIMES: { fontFamily: "'Times New Roman', Times, serif", fontWeight: 400 },
  GEORGIA: { fontFamily: 'Georgia, serif', fontWeight: 400 },
  TREBUCHET: { fontFamily: "'Trebuchet MS', sans-serif", fontWeight: 400 },
  TAHOMA: { fontFamily: 'Tahoma, Geneva, sans-serif', fontWeight: 400 },
  LORA: { fontFamily: lora.style.fontFamily, fontWeight: 400 },
  OPEN_SANS: { fontFamily: openSans.style.fontFamily, fontWeight: 400 },
  OPEN_SANS_LIGHT: { fontFamily: openSans.style.fontFamily, fontWeight: 300 },
  UBUNTU: { fontFamily: ubuntu.style.fontFamily, fontWeight: 400 },
  ROBOTO: { fontFamily: roboto.style.fontFamily, fontWeight: 400 },
  ROBOTO_LIGHT: { fontFamily: roboto.style.fontFamily, fontWeight: 300 },
  MERRIWEATHER: { fontFamily: merriweather.style.fontFamily, fontWeight: 400 },
  POPPINS: { fontFamily: poppins.style.fontFamily, fontWeight: 400 },
}

/** CSS font for an in-article ad font choice. */
export function adFontFace(font: AdFont): FontFace {
  return FACES[font]
}
