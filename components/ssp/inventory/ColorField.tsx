'use client'

interface ColorFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}

export function ColorField({ id, label, value, onChange }: ColorFieldProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between">
      <label htmlFor={id} className="text-[13px] text-[#37322F]">
        {label}
      </label>
      <span className="flex items-center gap-2">
        <span className="text-muted-foreground font-mono text-[11px] uppercase">{value}</span>
        <input
          id={id}
          type="color"
          value={value}
          onChange={e => onChange(e.target.value.toUpperCase())}
          className="h-7 w-9 cursor-pointer rounded border border-[rgba(55,50,47,0.2)] bg-white p-0.5"
        />
      </span>
    </div>
  )
}
