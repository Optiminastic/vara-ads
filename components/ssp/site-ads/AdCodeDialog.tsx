'use client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAdCode } from '@/hooks/useAdCode'
import { CircleCheckIcon, CopyIcon, TriangleWarningIcon } from '@/icons'

interface AdCodeDialogProps {
  open: boolean
  /** The site to verify; null shows the code only. */
  site: { id: string; domain: string; codeVerified: boolean } | null
  onOpenChange: (open: boolean) => void
}

interface CodeBoxProps {
  code: ReturnType<typeof useAdCode>
}

interface CodeStepsProps {
  hasSite: boolean
}

interface VerifyResultProps {
  verified: boolean
  message: string
}

function CodeSteps({ hasSite }: CodeStepsProps): React.JSX.Element {
  return (
    <ol className="space-y-1 text-[11px] text-[#37322F]/80">
      <li>1. Copy the code below.</li>
      <li>
        2. Paste it inside &lt;head&gt; on your site (theme header, or a &quot;header scripts&quot;
        setting) and publish.
      </li>
      <li>
        3.{' '}
        {hasSite
          ? 'Click Verify so we can check your home page.'
          : 'Open the site on the Sites page and click Verify.'}
      </li>
    </ol>
  )
}

function CodeBox({ code }: CodeBoxProps): React.JSX.Element {
  return (
    <div className="relative rounded-lg border border-[rgba(55,50,47,0.14)] bg-[#1F1C1A]">
      <pre className="overflow-x-auto p-3.5 pr-24 font-mono text-[11.5px] leading-relaxed break-all whitespace-pre-wrap text-[#F5EFE6]">
        {code.snippet ?? (code.loadError || 'Loading your code…')}
      </pre>
      <Button
        type="button"
        size="sm"
        onClick={() => void code.copy()}
        disabled={!code.snippet}
        className="absolute top-2 right-2 h-7 gap-1.5 bg-[#FAF7F2] px-2.5 text-[11px] text-[#37322F] hover:bg-white"
      >
        <CopyIcon className="size-3.5" />
        {code.copied ? 'Copied' : 'Copy'}
      </Button>
    </div>
  )
}

/** The Varaads site code: copy it into <head>, then check that it's there. */
export function AdCodeDialog({ open, site, onOpenChange }: AdCodeDialogProps): React.JSX.Element {
  const code = useAdCode(open, site?.id ?? null)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[600px]">
        <DialogHeader className="border-b border-[rgba(55,50,47,0.12)] bg-white px-5 py-3.5">
          <DialogTitle className="text-[13px] font-medium tracking-tight text-[#37322F]">
            {site ? `Connect ${site.domain}` : 'Your Varaads code'}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-[11px]">
            Paste this code between the &lt;head&gt;&lt;/head&gt; tags of every page. It&apos;s the
            same code for all your sites.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 px-5 py-4">
          <CodeSteps hasSite={site !== null} />
          <CodeBox code={code} />
          {site && <VerifySection code={code} verifiedBefore={site.codeVerified} />}
        </div>
      </DialogContent>
    </Dialog>
  )
}

interface VerifySectionProps {
  code: ReturnType<typeof useAdCode>
  verifiedBefore: boolean
}

function VerifyResult({ verified, message }: VerifyResultProps): React.JSX.Element {
  return (
    <div
      role="status"
      className={`flex items-start gap-2 rounded-md border p-2.5 text-[11px] ${
        verified
          ? 'border-[#15803D]/25 bg-[#ECFDF3] text-[#166534]'
          : 'border-[#C2410C]/25 bg-[#FFF7ED] text-[#9A3412]'
      }`}
    >
      {verified ? (
        <CircleCheckIcon className="mt-0.5 size-3.5 shrink-0" />
      ) : (
        <TriangleWarningIcon className="mt-0.5 size-3.5 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  )
}

function VerifySection({ code, verifiedBefore }: VerifySectionProps): React.JSX.Element {
  const r = code.result
  return (
    <div className="space-y-2.5 rounded-lg border border-[rgba(55,50,47,0.1)] bg-[#FBFAF8] p-3.5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[12px] font-medium text-[#37322F]">Check the code is on your site</p>
          <p className="text-muted-foreground text-[10.5px]">
            {verifiedBefore
              ? 'Verified before. Check again any time you change your site.'
              : 'We load your home page and look for the code.'}
          </p>
        </div>
        <Button
          type="button"
          onClick={() => void code.verify()}
          disabled={code.verifying}
          className="h-8 shrink-0 px-4 text-xs"
        >
          {code.verifying ? 'Checking…' : 'Verify'}
        </Button>
      </div>
      {r && <VerifyResult verified={r.verified} message={r.message} />}
    </div>
  )
}
