'use client'

import type { SearchOption } from '@/lib/searchOptions'

interface Props {
  id: string
  options: SearchOption[]
  active: number
  term: string
  loading: boolean
  ready: boolean
  onChoose: (o: SearchOption) => void
}

export function optionId(listId: string, index: number): string {
  return `${listId}-opt-${index}`
}

function Message({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <p className="text-muted-foreground px-3 py-2.5 text-xs">{children}</p>
}

function statusText(term: string, loading: boolean, ready: boolean): string {
  if (ready) return `Nothing named “${term.trim()}”.`
  return loading ? 'Searching…' : 'Type to search.'
}

interface RowProps {
  option: SearchOption
  id: string
  active: boolean
  onChoose: (o: SearchOption) => void
}

function ResultRow({ option, id, active, onChoose }: RowProps): React.JSX.Element {
  return (
    <li
      id={id}
      role="option"
      aria-selected={active}
      onMouseDown={e => e.preventDefault()}
      onClick={() => onChoose(option)}
      className={`flex cursor-pointer items-center gap-2 px-3 py-1.5 text-xs ${active ? 'bg-[#F0ECE6]' : 'hover:bg-[#F7F5F3]'}`}
    >
      <span className="text-muted-foreground w-14 shrink-0 text-[10px] tracking-wide uppercase">
        {option.kind}
      </span>
      <span className="truncate font-medium text-[#37322F]">{option.name}</span>
      <span className="text-muted-foreground ml-auto shrink-0 truncate text-[11px]">
        {option.detail}
      </span>
    </li>
  )
}

/** The dropdown under the header search: grouped hits, or a short status line. */
export function SearchResultsList({
  id,
  options,
  active,
  term,
  loading,
  ready,
  onChoose,
}: Props): React.JSX.Element {
  if (options.length === 0) {
    return (
      <div className="absolute top-full right-0 left-0 z-50 mt-1 rounded-md border border-[rgba(55,50,47,0.12)] bg-white shadow-lg">
        <Message>{statusText(term, loading, ready)}</Message>
      </div>
    )
  }
  return (
    <ul
      id={id}
      role="listbox"
      aria-label="Search results"
      className="absolute top-full right-0 left-0 z-50 mt-1 max-h-80 overflow-auto rounded-md border border-[rgba(55,50,47,0.12)] bg-white py-1 shadow-lg"
    >
      {options.map((o, i) => (
        <ResultRow
          key={o.key}
          option={o}
          id={optionId(id, i)}
          active={i === active}
          onChoose={onChoose}
        />
      ))}
    </ul>
  )
}
