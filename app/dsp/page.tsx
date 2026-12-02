import type { JSX } from 'react'

import { SwissShell } from '@/components/landing/SwissShell'
import {
  FOOTER,
  HERO,
  HIGHLIGHTS,
  MODULES,
  NAV,
  PRICING,
  SUMMIT,
} from '@/components/landing/content/dsp'

export default function DspPage(): JSX.Element {
  return (
    <SwissShell
      nav={NAV}
      hero={HERO}
      summit={SUMMIT}
      highlights={HIGHLIGHTS}
      modules={MODULES}
      pricing={PRICING}
      footer={FOOTER}
    />
  )
}
