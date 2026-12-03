"use client"

import { useState } from "react"
import { browserChips, geoChips, geoKey, languageChips, osChips, scheduleChips } from "./audienceSummary"
import { DeviceTypePicker } from "./DeviceTypePicker"
import { PickerField } from "./PickerField"
import { RuleModeToggle } from "./RuleModeToggle"
import { AudiencePickers, type Picker } from "./AudiencePickers"
import type { AudienceRules } from "./types"

interface AudienceTargetingProps {
  rules: AudienceRules
  onChange: (patch: Partial<AudienceRules>) => void
}

const count = (n: number): string => (n === 0 ? "Any" : String(n))

interface SectionProps {
  title: string
  children: React.ReactNode
}

function Section({ title, children }: SectionProps): React.JSX.Element {
  return (
    <section className="space-y-3 border-t border-[rgba(55,50,47,0.08)] pt-4">
      <h2 className="text-[13px] font-semibold text-[#37322F]">{title}</h2>
      {children}
    </section>
  )
}

export function AudienceTargeting({ rules, onChange }: AudienceTargetingProps): React.JSX.Element {
  const [open, setOpen] = useState<Picker>(null)
  const close = (): void => setOpen(null)

  return (
    <>
      <Section title="Location">
        <PickerField
          label="Geo positions"
          buttonText={`Select geo positions (${count(rules.geo.length)})`}
          chips={geoChips(rules)}
          onOpen={() => setOpen("geo")}
          onRemove={(k) => onChange({ geo: rules.geo.filter((g) => geoKey(g) !== k) })}
        />
      </Section>

      <Section title="Device">
        <DeviceTypePicker value={rules.devices} onChange={(devices) => onChange({ devices })} />
        <PickerField
          label="Operating system"
          buttonText={`Select operating systems (${count(rules.os.values.length)})`}
          chips={osChips(rules)}
          leading={<RuleModeToggle value={rules.os.mode} onChange={(mode) => onChange({ os: { ...rules.os, mode } })} />}
          onOpen={() => setOpen("os")}
          onRemove={(k) => onChange({ os: { ...rules.os, values: rules.os.values.filter((v) => v !== k) } })}
        />
        <PickerField
          label="Browser"
          buttonText={`Select browsers (${count(rules.browsers.values.length)})`}
          chips={browserChips(rules)}
          leading={<RuleModeToggle value={rules.browsers.mode} onChange={(mode) => onChange({ browsers: { ...rules.browsers, mode } })} />}
          onOpen={() => setOpen("browsers")}
          onRemove={(k) => onChange({ browsers: { ...rules.browsers, values: rules.browsers.values.filter((v) => v !== k) } })}
        />
        <PickerField
          label="Language"
          buttonText={`Select language (${count(rules.languages.length)})`}
          chips={languageChips(rules)}
          onOpen={() => setOpen("languages")}
          onRemove={(k) => onChange({ languages: rules.languages.filter((l) => l.code !== k) })}
        />
      </Section>

      <Section title="Date and time">
        <PickerField
          label="Schedule"
          buttonText={`Select day and time schedule (${scheduleChips(rules).length === 0 ? "Any" : "Custom"})`}
          chips={scheduleChips(rules)}
          onOpen={() => setOpen("schedule")}
          onRemove={(k) => onChange({ schedule: rules.schedule.map((h, d) => (String(d) === k ? [] : h)) })}
        />
      </Section>

      <AudiencePickers open={open} rules={rules} onChange={onChange} onClose={close} />
    </>
  )
}
