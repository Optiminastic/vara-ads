'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { MAX_MESSAGE_CHARS } from '@/services/assistant'

interface Props {
  sending: boolean
  error: string | null
  onSend: (content: string) => Promise<void>
}

interface MessageBoxProps {
  text: string
  onChange: (text: string) => void
  onEnter: () => void
}

function MessageBox({ text, onChange, onEnter }: MessageBoxProps): React.JSX.Element {
  return (
    <>
      <label htmlFor="assistant-message" className="sr-only">
        Message
      </label>
      <Textarea
        id="assistant-message"
        value={text}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            onEnter()
          }
        }}
        placeholder="Ask about your campaigns, audiences or results…"
        rows={2}
        className="max-h-48 min-h-12 resize-none border-0 px-1 text-[13px] shadow-none focus-visible:ring-0"
      />
    </>
  )
}

/** Message box: Enter sends, Shift+Enter adds a new line. */
export function AssistantComposer({ sending, error, onSend }: Props): React.JSX.Element {
  const [text, setText] = useState('')
  const trimmed = text.trim()
  const tooLong = trimmed.length > MAX_MESSAGE_CHARS
  const canSend = trimmed.length > 0 && !tooLong && !sending

  async function submit(): Promise<void> {
    if (!canSend) return
    try {
      await onSend(trimmed)
      setText('')
    } catch {
      // The error is shown below the box; the text stays so it can be sent again.
    }
  }

  return (
    <form
      onSubmit={e => {
        e.preventDefault()
        void submit()
      }}
      className="rounded-lg border border-[rgba(55,50,47,0.16)] bg-white p-2 shadow-[0_1px_2px_rgba(55,50,47,0.06)]"
    >
      <MessageBox text={text} onChange={setText} onEnter={() => void submit()} />
      <div className="flex items-center justify-between gap-2 pt-1">
        <p role="status" className="text-[11px] text-red-700">
          {tooLong ? `Messages can be at most ${MAX_MESSAGE_CHARS} characters.` : error}
        </p>
        <Button type="submit" size="sm" disabled={!canSend}>
          {sending ? 'Sending…' : 'Send'}
        </Button>
      </div>
    </form>
  )
}
