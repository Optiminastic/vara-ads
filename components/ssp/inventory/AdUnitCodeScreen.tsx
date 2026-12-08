'use client'

import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { useAdUnitCode } from '@/hooks/useAdUnitCode'
import { CodeBracketsIcon, CopyIcon, XmarkIcon } from '@/icons'

import { PlacementTips } from './PlacementTips'

interface AdUnitCodeScreenProps {
  placementId: string
  name: string
  inArticle: boolean
}

interface CodeSnippetSectionProps {
  placementId: string
}

function CodeScreenHeader(): React.JSX.Element {
  return (
    <header className="flex items-center gap-3 border-b border-[rgba(55,50,47,0.12)] px-4 py-3">
      <Link
        href="/dashboard/ads?tab=units"
        aria-label="Close"
        className="flex size-8 items-center justify-center rounded-full hover:bg-[#F0ECE6]"
      >
        <XmarkIcon className="size-4" />
      </Link>
      <h1 className="text-[17px] font-medium tracking-tight text-[#37322F]">Code generator</h1>
    </header>
  )
}

function CodeInstructions(): React.JSX.Element {
  return (
    <ul className="list-disc space-y-3 pl-4 text-[12.5px] leading-relaxed text-[#37322F]">
      <li>
        Paste the code between the &lt;body&gt;&lt;/body&gt; tags, exactly where you want the ad to
        appear, on every page where it should show.
      </li>
      <li>
        The first line is your site code. If it&apos;s already in your &lt;head&gt;, you can leave
        it out here.
      </li>
      <li>
        It can take a few minutes for the ad to appear. Until advertisers bid on your space, the
        slot stays empty.
      </li>
    </ul>
  )
}

function CodeSnippetSection({ placementId }: CodeSnippetSectionProps): React.JSX.Element {
  const code = useAdUnitCode(placementId)
  return (
    <section className="rounded-xl border border-[rgba(55,50,47,0.12)] bg-white p-6">
      <h3 className="flex items-center gap-2 text-[13px] font-semibold text-[#37322F]">
        <CodeBracketsIcon className="size-[18px] text-[#3F7CC8]" />
        Copy and paste this code on your site
      </h3>
      <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          <pre className="max-h-72 overflow-auto rounded-lg bg-[#F4F1EC] p-4 font-mono text-[12px] leading-relaxed text-[#37322F]">
            {code.snippet ?? (code.error || 'Loading the code…')}
          </pre>
          <Button
            variant="ghost"
            onClick={code.copy}
            disabled={!code.snippet}
            className="mt-2 h-8 gap-1.5 px-2 text-[13px] font-medium"
          >
            <CopyIcon className="size-4" />
            {code.copied ? 'Copied' : 'Copy code snippet'}
          </Button>
        </div>
        <CodeInstructions />
      </div>
    </section>
  )
}

/** "Code generator": the ad unit was created, now place its code. */
export function AdUnitCodeScreen({
  placementId,
  name,
  inArticle,
}: AdUnitCodeScreenProps): React.JSX.Element {
  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-white">
      <CodeScreenHeader />
      <div className="mx-auto w-full max-w-4xl space-y-5 px-6 py-6">
        <h2 className="text-[17px] text-[#37322F]">
          Now place the {inArticle ? 'in-article' : 'display'} ad{' '}
          <span className="font-mono text-[15px]">{name}</span>
        </h2>
        <PlacementTips kind={inArticle ? 'in-article' : 'display'} />
        <CodeSnippetSection placementId={placementId} />
        <div className="flex justify-end">
          <Button asChild className="h-9 px-6 text-xs">
            <Link href="/dashboard/ads?tab=units">I&apos;m done</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
