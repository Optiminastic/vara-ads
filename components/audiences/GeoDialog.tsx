"use client"

import { useState } from "react"
import { COUNTRIES, citiesOf, geoLabel, regionsOf } from "@/lib/geo/geoData"
import { PickerDialog } from "./PickerDialog"
import { SearchSelect, type SearchOption } from "./SearchSelect"
import { SelectedColumn, SelectedItem } from "./SelectedItem"
import type { GeoRule, RuleMode } from "./types"

interface GeoDialogProps {
  open: boolean
  value: GeoRule[]
  onClose: () => void
  onSave: (geo: GeoRule[]) => void
}

const COUNTRY_OPTIONS: SearchOption[] = COUNTRIES.map((c) => ({ value: c.code, label: c.name }))
const toOptions = (names: string[]): SearchOption[] => names.map((n) => ({ value: n, label: n }))
const sameGeo = (a: GeoRule, b: Omit<GeoRule, "mode">): boolean =>
  a.country === b.country && a.region === b.region && a.city === b.city

export function GeoDialog({ open, value, onClose, onSave }: GeoDialogProps): React.JSX.Element {
  const [draft, setDraft] = useState<GeoRule[]>(value)
  const [country, setCountry] = useState("")
  const [region, setRegion] = useState("")
  const [city, setCity] = useState("")
  const regions = country ? regionsOf(country) : []
  const cities = country && region ? citiesOf(country, region) : []

  const add = (mode: RuleMode): void => {
    if (!country) return
    const geo: Omit<GeoRule, "mode"> = { country, ...(region && { region }), ...(city && { city }) }
    setDraft((d) => [...d.filter((g) => !sameGeo(g, geo)), { ...geo, mode }])
    setCity("")
  }

  return (
    <PickerDialog
      open={open}
      wide
      title="Select geo positions"
      description="Choose the countries, regions or cities to include or exclude. Leave empty to target everywhere."
      onCancel={onClose}
      onConfirm={() => onSave(draft)}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <SearchSelect
            label="Country"
            placeholder="Select country"
            value={country}
            options={COUNTRY_OPTIONS}
            onChange={(v) => { setCountry(v); setRegion(""); setCity("") }}
          />
          <SearchSelect
            label="Region"
            placeholder={country && regions.length === 0 ? "Whole country" : "Select region (optional)"}
            value={region}
            options={toOptions(regions)}
            disabled={regions.length === 0}
            onChange={(v) => { setRegion(v); setCity("") }}
          />
          <SearchSelect
            label="City"
            placeholder="Select city (optional)"
            value={city}
            options={toOptions(cities)}
            disabled={cities.length === 0}
            onChange={setCity}
          />
          <div className="flex justify-end gap-2 pt-1">
            <AddButton mode="include" disabled={!country} onClick={() => add("include")} />
            <AddButton mode="exclude" disabled={!country} onClick={() => add("exclude")} />
          </div>
        </div>
        <SelectedColumn count={draft.length} emptyText="No geo restrictions — ads can run everywhere." onClear={() => setDraft([])}>
          {draft.map((g) => (
            <SelectedItem
              key={geoLabel(g)}
              label={geoLabel(g)}
              mode={g.mode}
              onRemove={() => setDraft((d) => d.filter((x) => !sameGeo(x, g)))}
            />
          ))}
        </SelectedColumn>
      </div>
    </PickerDialog>
  )
}

interface AddButtonProps {
  mode: RuleMode
  disabled: boolean
  onClick: () => void
}

function AddButton({ mode, disabled, onClick }: AddButtonProps): React.JSX.Element {
  const include = mode === "include"
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`h-8 rounded-md px-4 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] disabled:opacity-40 ${
        include ? "bg-[#15803D] hover:bg-[#126B33]" : "bg-[#B91C1C] hover:bg-[#9B1818]"
      }`}
    >
      {include ? "+ Include" : "⊘ Exclude"}
    </button>
  )
}
