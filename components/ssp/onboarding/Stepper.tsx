'use client'

import { Check } from 'lucide-react'

const ITEMS = [
  { n: 1 as const, label: 'Site & contact' },
  { n: 2 as const, label: 'Inventory' },
  { n: 3 as const, label: 'Drop in the SDK' },
]

export type StepNum = 1 | 2 | 3

export function Stepper({ step }: { step: StepNum }): React.JSX.Element {
  return (
    <div className="flex items-center gap-3">
      {ITEMS.map((it, i) => {
        const active = step === it.n
        const done = step > it.n
        return (
          <div key={it.n} className="flex flex-1 items-center gap-3">
            <div
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                active || done
                  ? 'bg-[#37322F] text-white'
                  : 'border border-[#E0DEDB] bg-white text-[rgba(55,50,47,0.5)]'
              }`}
            >
              {done ? <Check size={12} /> : it.n}
            </div>
            <span
              className={`text-xs font-medium ${
                active || done ? 'text-[#37322F]' : 'text-[rgba(55,50,47,0.5)]'
              }`}
            >
              {it.label}
            </span>
            {i < ITEMS.length - 1 && <div className="h-px flex-1 bg-[rgba(55,50,47,0.12)]" />}
          </div>
        )
      })}
    </div>
  )
}
