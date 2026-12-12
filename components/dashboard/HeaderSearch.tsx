'use client'

import { Input } from '@/components/ui/input'
import { useHeaderSearch } from '@/hooks/useHeaderSearch'
import { SearchIcon } from '@/icons'

import { SearchResultsList, optionId } from './SearchResultsList'

const LIST_ID = 'header-search-results'

/** Search campaigns, ad groups and ads by name, with results as you type (audit #36). */
export function HeaderSearch(): React.JSX.Element {
  const s = useHeaderSearch()
  const showList = s.open && s.term.trim().length > 0
  return (
    <div role="search" className="relative max-w-sm min-w-0 flex-1">
      <SearchIcon className="text-muted-foreground absolute top-1/2 left-2.5 size-3 -translate-y-1/2" />
      <Input
        type="search"
        role="combobox"
        aria-label="Search campaigns, ad groups and ads"
        aria-autocomplete="list"
        aria-expanded={showList && s.options.length > 0}
        aria-controls={LIST_ID}
        aria-activedescendant={s.active >= 0 ? optionId(LIST_ID, s.active) : undefined}
        placeholder="Search campaigns, ad groups, ads…"
        autoComplete="off"
        value={s.term}
        onChange={e => s.setTerm(e.target.value)}
        onKeyDown={s.onKeyDown}
        onFocus={() => s.setOpen(true)}
        onBlur={() => s.setOpen(false)}
        className="h-7 border-[rgba(55,50,47,0.12)] bg-white pl-7 text-xs focus-visible:border-[rgba(55,50,47,0.32)] focus-visible:ring-[rgba(55,50,47,0.06)]"
      />
      {showList && (
        <SearchResultsList
          id={LIST_ID}
          options={s.options}
          active={s.active}
          term={s.term}
          loading={s.loading}
          ready={s.ready}
          onChoose={s.choose}
        />
      )}
      <span role="status" className="sr-only">
        {showList && s.ready ? `${s.options.length} results` : ''}
      </span>
    </div>
  )
}
