'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { CircleCheckIcon, CopyIcon } from '@/icons'

interface Props {
  value: string
  label: string
}

/** Copies an id to the clipboard and confirms it for a moment. */
export function CopyIdButton({ value, label }: Props): React.JSX.Element {
  const [copied, setCopied] = useState(false)

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-6 w-6 shrink-0 hover:bg-[#F0ECE6]"
        onClick={() => void copy()}
        aria-label={`Copy ${label}`}
        title={copied ? 'Copied' : `Copy ${label}`}
      >
        {copied ? (
          <CircleCheckIcon className="size-3 text-[#15803D]" />
        ) : (
          <CopyIcon className="size-3" />
        )}
      </Button>
      <span role="status" className="sr-only">
        {copied ? `${label} copied` : ''}
      </span>
    </>
  )
}
