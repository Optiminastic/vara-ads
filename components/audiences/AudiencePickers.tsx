"use client"

import { ChecklistDialog } from "./ChecklistDialog"
import { GeoDialog } from "./GeoDialog"
import { LanguageDialog } from "./LanguageDialog"
import { ScheduleDialog } from "./ScheduleDialog"
import { BROWSERS, OPERATING_SYSTEMS, type AudienceRules } from "./types"

export type Picker = "geo" | "os" | "browsers" | "languages" | "schedule" | null

interface AudiencePickersProps {
  open: Picker
  rules: AudienceRules
  onChange: (patch: Partial<AudienceRules>) => void
  onClose: () => void
}

/** The picker dialogs. Each mounts only while open, so Cancel discards its draft. */
export function AudiencePickers({ open, rules, onChange, onClose }: AudiencePickersProps): React.JSX.Element {
  return (
    <>
      {open === "geo" && (
        <GeoDialog open value={rules.geo} onClose={onClose} onSave={(geo) => { onChange({ geo }); onClose() }} />
      )}
      {open === "os" && (
        <ChecklistDialog
          open
          title="Select operating systems"
          description="Tick the operating systems to include or exclude. None ticked = any OS."
          options={OPERATING_SYSTEMS}
          value={rules.os.values}
          onClose={onClose}
          onSave={(values) => { onChange({ os: { ...rules.os, values } }); onClose() }}
        />
      )}
      {open === "browsers" && (
        <ChecklistDialog
          open
          title="Select browsers"
          description="Tick the browsers to include or exclude. None ticked = any browser."
          options={BROWSERS}
          value={rules.browsers.values}
          onClose={onClose}
          onSave={(values) => { onChange({ browsers: { ...rules.browsers, values } }); onClose() }}
        />
      )}
      {open === "languages" && (
        <LanguageDialog open value={rules.languages} onClose={onClose} onSave={(languages) => { onChange({ languages }); onClose() }} />
      )}
      {open === "schedule" && (
        <ScheduleDialog open value={rules.schedule} onClose={onClose} onSave={(schedule) => { onChange({ schedule }); onClose() }} />
      )}
    </>
  )
}
