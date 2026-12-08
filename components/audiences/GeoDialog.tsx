'use client'

import { useState } from 'react'

import { COUNTRIES, citiesOf, geoLabel, regionsOf } from '@/lib/geo/geoData'

import { PickerDialog } from './PickerDialog'
import { type SearchOption, SearchSelect } from './SearchSelect'
import { SelectedColumn, SelectedItem } from './SelectedItem'
import type { GeoRule, RuleMode } from './types'

interface GeoDialogProps {
  open: boolean
  value: GeoRule[]
  onClose: () => void
  onSave: (geo: GeoRule[]) => void
}

const COUNTRY_OPTIONS: SearchOption[] = COUNTRIES.map(c => ({ value: c.code, label: c.name }))
const toOptions = (names: string[]): SearchOption[] => names.map(n => ({ value: n, label: n }))
const sameGeo = (a: GeoRule, b: Omit<GeoRule, 'mode'>): boolean =>
  a.country === b.country && a.region === b.region && a.city === b.city

interface GeoPicker {
  country: string
  region: string
  city: string
  regions: string[]
  cities: string[]
  pickCountry: (v: string) => void
  pickRegion: (v: string) => void
  setCity: (v: string) => void
}

function useGeoPicker(): GeoPicker {
  const [country, setCountry] = useState('')
  const [region, setRegion] = useState('')
  const [city, setCity] = useState('')
  const regions = country ? regionsOf(country) : []
  const cities = country && region ? citiesOf(country, region) : []
  const pickCountry = (v: string): void => {
    setCountry(v)
    setRegion('')
    setCity('')
  }
  const pickRegion = (v: string): void => {
    setRegion(v)
    setCity('')
  }
  return { country, region, city, regions, cities, pickCountry, pickRegion, setCity }
}

interface GeoLocationColumnProps {
  picker: GeoPicker
  onAdd: (mode: RuleMode) => void
}

function GeoLocationColumn({ picker, onAdd }: GeoLocationColumnProps): React.JSX.Element {
  const { country, region, city, regions, cities, pickCountry, pickRegion, setCity } = picker
  return (
    <div className="flex flex-col gap-3">
      <SearchSelect
        label="Country"
        placeholder="Select country"
        value={country}
        options={COUNTRY_OPTIONS}
        onChange={pickCountry}
      />
      <SearchSelect
        label="Region"
        placeholder={country && regions.length === 0 ? 'Whole country' : 'Select region (optional)'}
        value={region}
        options={toOptions(regions)}
        disabled={regions.length === 0}
        onChange={pickRegion}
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
        <AddButton mode="include" disabled={!country} onClick={() => onAdd('include')} />
        <AddButton mode="exclude" disabled={!country} onClick={() => onAdd('exclude')} />
      </div>
    </div>
  )
}

export function GeoDialog({ open, value, onClose, onSave }: GeoDialogProps): React.JSX.Element {
  const [draft, setDraft] = useState<GeoRule[]>(value)
  const picker = useGeoPicker()

  const add = (mode: RuleMode): void => {
    const { country, region, city } = picker
    if (!country) return
    const geo: Omit<GeoRule, 'mode'> = { country, ...(region && { region }), ...(city && { city }) }
    setDraft(d => [...d.filter(g => !sameGeo(g, geo)), { ...geo, mode }])
    picker.setCity('')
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
        <GeoLocationColumn picker={picker} onAdd={add} />
        <SelectedColumn
          count={draft.length}
          emptyText="No geo restrictions. Ads can run everywhere."
          onClear={() => setDraft([])}
        >
          {draft.map(g => (
            <SelectedItem
              key={geoLabel(g)}
              label={geoLabel(g)}
              mode={g.mode}
              onRemove={() => setDraft(d => d.filter(x => !sameGeo(x, g)))}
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
  const include = mode === 'include'
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`h-8 rounded-md px-4 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] disabled:opacity-40 ${
        include ? 'bg-[#15803D] hover:bg-[#126B33]' : 'bg-[#B91C1C] hover:bg-[#9B1818]'
      }`}
    >
      {include ? '+ Include' : '⊘ Exclude'}
    </button>
  )
}
