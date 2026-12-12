import localFont from 'next/font/local'

import type { AdFont } from '@/components/ssp/inventory/types'

// Self-hosted from app/fonts (latin subset), so builds never fetch from Google Fonts.
// Only loaded where this module is used (the in-article editor and its previews).
const lora = localFont({ src: '../app/fonts/lora-400.woff2', weight: '400', display: 'swap' })
const openSans = localFont({
  src: [
    { path: '../app/fonts/open-sans-300.woff2', weight: '300' },
    { path: '../app/fonts/open-sans-400.woff2', weight: '400' },
  ],
  display: 'swap',
})
const ubuntu = localFont({ src: '../app/fonts/ubuntu-400.woff2', weight: '400', display: 'swap' })
const roboto = localFont({
  src: [
    { path: '../app/fonts/roboto-300.woff2', weight: '300' },
    { path: '../app/fonts/roboto-400.woff2', weight: '400' },
  ],
  display: 'swap',
})
const merriweather = localFont({
  src: '../app/fonts/merriweather-400.woff2',
  weight: '400',
  display: 'swap',
})
const poppins = localFont({ src: '../app/fonts/poppins-400.woff2', weight: '400', display: 'swap' })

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
